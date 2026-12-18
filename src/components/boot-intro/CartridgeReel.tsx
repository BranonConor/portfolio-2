"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
} from "react";
import type {
  CSSProperties,
  MouseEvent as ReactMouseEvent,
  PointerEvent as ReactPointerEvent,
} from "react";
import { Text } from "@chakra-ui/react";
import type { Cartridge } from "@/lib/cartridges";
import { EUSEBIO_COLORS } from "@/lib/eusebioColors";
import { proseFont } from "../proseFont";
import { pixelFont } from "./pixelFont";
import {
  CAROUSEL_QUERY,
  NO_TILT,
  POINTER_FOLLOW_SECONDS,
  nearestIndex,
  shortestStep,
  tiltFor,
  tiltTransform,
  withPointer,
  wrapDistance,
} from "./reelMath";
import type { Tilt } from "./reelMath";
import styles from "./CartridgeReel.module.css";

export interface ArtPose {
  /** The artwork's box on screen right now, as the reel has placed and sized it. */
  rect: DOMRect;
  /** How it is leaning, in degrees, so a flight can start from the same pose. */
  tilt: Tilt;
}

export interface CartridgeReelHandle {
  /** Where a cartridge's artwork is on screen right now, wherever the reel has put it. */
  getArtPose: (index: number) => ArtPose | null;
  /** Rolls the reel on by whole cartridges (negative goes back), looping round. */
  step: (by: number) => void;
}

interface CartridgeReelProps {
  items: Cartridge[];
  /** The cartridge in the middle, as last reported, so assistive tech hears which is selected. */
  selected: number;
  /** A different cartridge is now in the middle (scrolled, swiped, keyed or tabbed to). */
  onSelect: (index: number) => void;
  /** Someone chose a cartridge: a tap, a click, or Enter on it. Never fired by scrolling or swiping. */
  onLoad: (index: number) => void;
  /** Shown and listening for the wheel and swipes. */
  visible: boolean;
  /** The cartridge flying off to the console, hidden here so it isn't drawn twice. */
  launching: number | null;
  reducedMotion: boolean;
  /** Measured spot for the wide-screen column. Until then the stylesheet places it. */
  placement?: { left: number; top: string };
}

interface DragState {
  id: number;
  x: number;
  y: number;
  from: number;
  started: boolean;
  samples: { t: number; pos: number }[];
}

// How quickly the reel eases toward where it is headed, as a time constant in
// seconds: short follows the wheel closely, longer settles a key press or a
// flick gently.
const FOLLOW_WHEEL = 0.07;
const SETTLE = 0.11;
const SETTLE_FLICK = 0.14;

// A press that moves less than this is a tap. Past it, the press is a swipe
// (when it runs along the reel) and never counts as a click.
const TAP_SLOP_PX = 10;
const DRAG_START_PX = 6;
const WHEEL_IDLE_MS = 130;
const MAX_WHEEL_PX = 300;
// A flick carries on for this long at its release speed, up to a couple of items.
const FLICK_SECONDS = 0.16;
const MAX_FLICK_ITEMS = 2;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

// Safari before 15.4 can't evaluate :focus-visible. Treat its focus as keyboard focus.
const isKeyboardFocus = (element: Element) => {
  try {
    return element.matches(":focus-visible");
  } catch {
    return true;
  }
};

// The EUSEBIO colors, handed to the stylesheet as --c0 ... --c6.
const PALETTE_SIZE = EUSEBIO_COLORS.length;
const PALETTE_VARS = Object.fromEntries(
  EUSEBIO_COLORS.map((color, i) => [`--c${i}`, color]),
) as CSSProperties;

/**
 * A cartridge's name, written once for assistive tech and once, letter by
 * letter, for the eyes. Each letter carries its place in the word (--i), how
 * far into the color cycle it starts (--j) and its own color (--c), so the
 * stylesheet can run a wave of colors and hops along the active label (the
 * letters are the same width either way, so nothing moves when it's on).
 * The first copy is the one that's announced; the lettered one is hidden
 * from assistive tech so the name is never read twice or spelled out.
 */
function Letters({ text }: { text: string }) {
  const letters = Array.from(text);
  return (
    <>
      <span className={styles.plain}>{text}</span>
      <span
        className={styles.letters}
        aria-hidden="true"
        style={{ "--n": letters.length } as CSSProperties}
      >
        {letters.map((letter, i) => (
          <span
            key={i}
            className={styles.letter}
            style={
              {
                "--i": i,
                "--j": (PALETTE_SIZE - (i % PALETTE_SIZE)) % PALETTE_SIZE,
                "--c": `var(--c${i % PALETTE_SIZE})`,
              } as CSSProperties
            }
          >
            {letter === " " ? "\u00a0" : letter}
          </span>
        ))}
      </span>
    </>
  );
}

/**
 * The home screen's cartridge picker: a loop of cartridges that float by,
 * growing as they reach the middle and shrinking away from it. Scroll, swipe
 * or press arrow keys and they keep coming round in the same order, forever
 * in either direction. A column with the labels on the right on wide screens,
 * a row with the labels underneath on phones and tablets.
 *
 * There is exactly one node per cartridge. The loop is drawn by moving each
 * one to its shortest distance from the middle, not by repeating the list, so
 * keyboard and screen readers meet each cartridge once. Position is a real
 * number of items kept outside React and written straight to each node's
 * --d and --a (the stylesheet does the rest), so a swipe doesn't re-render
 * anything.
 *
 * The artwork also leans a little as it floats by (a small, different tilt
 * for each cartridge that eases to upright in the middle), and with a mouse
 * on a wide screen it leans toward the pointer the way the console does. Only
 * the artwork moves: labels and the tappable area stay level and still.
 *
 * Choosing is separate from moving: only a tap, a click or Enter on a
 * cartridge calls `onLoad`. A press that turns into a swipe never does.
 */
export const CartridgeReel = forwardRef<CartridgeReelHandle, CartridgeReelProps>(
  function CartridgeReel(
    {
      items,
      selected,
      onSelect,
      onLoad,
      visible,
      launching,
      reducedMotion,
      placement,
    },
    ref,
  ) {
    const count = items.length;
    const trackRef = useRef<HTMLDivElement>(null);
    const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
    const boxRefs = useRef<(HTMLSpanElement | null)[]>([]);
    const artRefs = useRef<(HTMLImageElement | null)[]>([]);
    // How each cartridge's artwork was last drawn.
    const posed = useRef<Tilt[]>([]);
    const startIndex = useRef(selected).current;
    const drag = useRef<DragState | null>(null);
    const suppressClick = useRef(false);

    // The handlers below are made once, so they read the latest props here.
    const live = useRef({ onSelect, active: false, launching, reducedMotion, count });
    live.current = {
      onSelect,
      active: visible && launching === null,
      launching,
      reducedMotion,
      count,
    };

    const state = useRef({
      pos: selected,
      target: selected,
      tau: SETTLE,
      raf: 0,
      last: 0,
      // The cartridge the parent was last told is in the middle.
      reported: selected,
      // True while rolling to a cartridge already announced (a key press or
      // focus), so the reel doesn't announce each one it passes on the way.
      following: false,
      settleTimer: 0,
      // The pointer's place across the screen, -1 to 1, as the artwork leans
      // toward it now and where that is headed.
      leanX: 0,
      leanY: 0,
      leanToX: 0,
      leanToY: 0,
    });

    const engine = useMemo(() => {
      const s = state.current;

      let carousel: MediaQueryList | null = null;
      const horizontal = () =>
        (carousel ??= window.matchMedia(CAROUSEL_QUERY)).matches;

      // Puts everything where it belongs: each cartridge's distance from the
      // middle (the stylesheet turns that into size, fade and place) and the
      // lean of its artwork.
      const paint = () => {
        const { count: n, reducedMotion: still } = live.current;
        for (let i = 0; i < n; i += 1) {
          const node = itemRefs.current[i];
          if (!node) continue;
          const d = wrapDistance(i - s.pos, n);
          const a = Math.abs(d);
          node.style.setProperty("--d", d.toFixed(4));
          node.style.setProperty("--a", a.toFixed(4));
          node.style.zIndex = String(Math.round((n - a) * 10));

          const tilt = still
            ? NO_TILT
            : withPointer(tiltFor(i, d), s.leanX, s.leanY);
          posed.current[i] = tilt;
          const art = artRefs.current[i];
          if (art) art.style.transform = still ? "" : tiltTransform(tilt);
        }
      };

      const render = () => {
        paint();
        const { count: n, onSelect: report, launching: busy } = live.current;
        const near = nearestIndex(s.pos, n);
        if (near !== s.reported && !s.following && busy === null) {
          s.reported = near;
          report(near);
        }
      };

      // One loop eases both the position and the lean, and stops when both
      // have arrived.
      const frame = (now: number) => {
        s.raf = 0;
        const dt = clamp((now - s.last) / 1000, 0, 0.05);
        s.last = now;
        let moving = false;

        const gap = s.target - s.pos;
        const arrived = Math.abs(gap) < 0.0008;
        if (arrived) {
          s.pos = s.target;
        } else {
          s.pos += gap * (1 - Math.exp(-dt / s.tau));
          moving = true;
        }

        const gapX = s.leanToX - s.leanX;
        const gapY = s.leanToY - s.leanY;
        if (Math.abs(gapX) < 0.0005 && Math.abs(gapY) < 0.0005) {
          s.leanX = s.leanToX;
          s.leanY = s.leanToY;
        } else {
          const k = 1 - Math.exp(-dt / POINTER_FOLLOW_SECONDS);
          s.leanX += gapX * k;
          s.leanY += gapY * k;
          moving = true;
        }

        render();
        if (arrived) s.following = false;
        if (moving) s.raf = requestAnimationFrame(frame);
      };

      const kick = () => {
        if (s.raf) return;
        s.last = performance.now();
        s.raf = requestAnimationFrame(frame);
      };

      const halt = () => {
        if (s.raf) cancelAnimationFrame(s.raf);
        s.raf = 0;
        window.clearTimeout(s.settleTimer);
      };

      const moveTo = (target: number, tau: number, following = false) => {
        s.target = target;
        s.tau = tau;
        s.following = following;
        if (live.current.reducedMotion) {
          // No easing: jump, then let go of the "following" flag.
          s.pos = target;
          render();
          s.following = false;
          return;
        }
        kick();
      };

      // Rolls to a whole-number position and tells the parent which cartridge
      // that is right away, rather than announcing each one passed on the way.
      const roll = (target: number) => {
        const { count: n, onSelect: report, launching: busy } = live.current;
        if (busy !== null) return;
        window.clearTimeout(s.settleTimer);
        moveTo(target, SETTLE, true);
        const index = nearestIndex(target, n);
        if (index !== s.reported) {
          s.reported = index;
          report(index);
        }
      };

      // Keys: on by one cartridge, from wherever the reel is headed.
      const stepBy = (by: number) => roll(Math.round(s.target) + by);

      // Keyboard focus: roll to that cartridge by the shortest way round.
      const goTo = (index: number) => {
        const n = live.current.count;
        const base = Math.round(s.target);
        roll(base + shortestStep(nearestIndex(base, n), index, n));
      };

      // Pixels between neighboring cartridges. Mirrors --pitch in the
      // stylesheet: a fifth of the column's height, or a clamped share of the
      // row's width.
      const pitch = () => {
        const box = trackRef.current?.getBoundingClientRect();
        if (!box) return 120;
        return horizontal()
          ? clamp(box.width * 0.36, 124, 200)
          : box.height / live.current.count;
      };

      // Where the artwork should lean toward: the pointer's place on screen,
      // or 0, 0 to settle back upright.
      const leanToward = (x: number, y: number) => {
        s.leanToX = x;
        s.leanToY = y;
        kick();
      };

      return {
        paint,
        render,
        halt,
        moveTo,
        stepBy,
        goTo,
        horizontal,
        pitch,
        leanToward,
      };
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        getArtPose: (index) => {
          const box = boxRefs.current[index];
          if (!box) return null;
          return {
            rect: box.getBoundingClientRect(),
            tilt: posed.current[index] ?? NO_TILT,
          };
        },
        step: engine.stepBy,
      }),
      [engine],
    );

    useEffect(() => () => engine.halt(), [engine]);

    // Draws the artwork's lean from the start, and flattens it when motion is
    // reduced.
    useEffect(() => {
      engine.paint();
    }, [engine, reducedMotion]);

    // The wheel works anywhere on the home screen, not only over the reel.
    useEffect(() => {
      const onWheel = (event: WheelEvent) => {
        if (!live.current.active || event.ctrlKey) return;
        event.preventDefault();
        const s = state.current;
        const unit =
          event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
        const dx = event.deltaX * unit;
        const dy = event.deltaY * unit;
        // Whichever way the gesture leans moves the reel.
        const delta = clamp(Math.abs(dx) > Math.abs(dy) ? dx : dy, -MAX_WHEEL_PX, MAX_WHEEL_PX);
        engine.moveTo(s.target + delta / engine.pitch(), FOLLOW_WHEEL);
        window.clearTimeout(s.settleTimer);
        // When the wheel goes quiet, settle on the nearest cartridge.
        s.settleTimer = window.setTimeout(
          () => engine.moveTo(Math.round(s.target), SETTLE),
          WHEEL_IDLE_MS,
        );
      };
      window.addEventListener("wheel", onWheel, { passive: false });
      return () => window.removeEventListener("wheel", onWheel);
    }, [engine]);

    // With a mouse, on a wide screen, the artwork leans toward the pointer a
    // touch, like the console does. Touch, pens, phones and tablets, reduced
    // motion and a launch in progress all keep it upright. When the pointer
    // leaves the window it settles back.
    useEffect(() => {
      const s = state.current;
      const onMove = (event: PointerEvent) => {
        const { active, reducedMotion: still } = live.current;
        if (event.pointerType !== "mouse" || !active || still || engine.horizontal()) {
          if (s.leanToX !== 0 || s.leanToY !== 0) engine.leanToward(0, 0);
          return;
        }
        engine.leanToward(
          clamp((event.clientX / window.innerWidth) * 2 - 1, -1, 1),
          clamp((event.clientY / window.innerHeight) * 2 - 1, -1, 1),
        );
      };
      const onOut = (event: PointerEvent) => {
        if (event.relatedTarget === null) engine.leanToward(0, 0);
      };
      const rest = () => engine.leanToward(0, 0);
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerout", onOut);
      window.addEventListener("blur", rest);
      return () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerout", onOut);
        window.removeEventListener("blur", rest);
      };
    }, [engine]);

    const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!live.current.active || !event.isPrimary) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      suppressClick.current = false;
      drag.current = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        from: state.current.pos,
        started: false,
        samples: [],
      };
    };

    const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
      const d = drag.current;
      if (!d || event.pointerId !== d.id) return;
      const s = state.current;
      const horizontal = engine.horizontal();
      const dx = event.clientX - d.x;
      const dy = event.clientY - d.y;
      const along = horizontal ? dx : dy;
      const across = horizontal ? dy : dx;

      if (Math.hypot(dx, dy) > TAP_SLOP_PX) suppressClick.current = true;

      if (!d.started) {
        // Wait to see which way the press goes. Across the reel is not ours.
        if (Math.abs(along) < DRAG_START_PX || Math.abs(along) < Math.abs(across)) return;
        d.started = true;
        suppressClick.current = true;
        engine.halt();
        s.target = s.pos;
        s.following = false;
        // The swipe begins from here, so the reel doesn't jump by the slop.
        d.x = event.clientX;
        d.y = event.clientY;
        d.from = s.pos;
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          // Capture is a nicety; the swipe still works without it.
        }
        return;
      }

      s.pos = d.from - (horizontal ? dx : dy) / engine.pitch();
      s.target = s.pos;
      d.samples.push({ t: event.timeStamp, pos: s.pos });
      while (d.samples.length > 2 && event.timeStamp - d.samples[0].t > 100) {
        d.samples.shift();
      }
      engine.render();
    };

    const endPointer = (event: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) => {
      const d = drag.current;
      if (!d || event.pointerId !== d.id) return;
      drag.current = null;
      // The click that follows a swipe arrives right after this. Once it has
      // been ignored, taps count again.
      if (suppressClick.current) {
        window.setTimeout(() => {
          suppressClick.current = false;
        }, 80);
      }
      if (!d.started) return;
      try {
        event.currentTarget.releasePointerCapture(event.pointerId);
      } catch {
        // Already released.
      }
      const s = state.current;
      let carry = 0;
      if (!cancelled && d.samples.length >= 2) {
        const first = d.samples[0];
        const last = d.samples[d.samples.length - 1];
        const seconds = (last.t - first.t) / 1000;
        if (seconds > 0.01) carry = ((last.pos - first.pos) / seconds) * FLICK_SECONDS;
      }
      engine.moveTo(
        Math.round(s.pos + clamp(carry, -MAX_FLICK_ITEMS, MAX_FLICK_ITEMS)),
        SETTLE_FLICK,
      );
    };

    const onClickCapture = (event: ReactMouseEvent<HTMLDivElement>) => {
      if (!suppressClick.current) return;
      event.preventDefault();
      event.stopPropagation();
    };

    return (
      <div
        className={styles.dock}
        style={
          {
            opacity: visible ? 1 : 0,
            pointerEvents: visible ? "auto" : "none",
            // Only the wide-screen column reads these (see the stylesheet),
            // so a stale measurement can't disturb the phone/tablet row.
            ...(placement
              ? { "--dock-left": `${placement.left}px`, "--dock-top": placement.top }
              : null),
          } as CSSProperties
        }
      >
        <div className={styles.reel} style={PALETTE_VARS}>
          {/* On phones the heading and hint step down a size so the label
              under the middle cartridge is what the eye lands on. */}
          <Text
            className={pixelFont.className}
            fontSize={["8px", "11px"]}
            letterSpacing={["0.14em", "0.18em"]}
            color="brand.text"
          >
            INSERT CARTRIDGE
          </Text>
          <div
            ref={trackRef}
            className={styles.track}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={(event) => endPointer(event, false)}
            onPointerCancel={(event) => endPointer(event, true)}
            onClickCapture={onClickCapture}
          >
            <ul role="listbox" aria-label="Site sections" className={styles.list}>
              {items.map((item, index) => {
                // Where each cartridge starts, before any script has run.
                const d = wrapDistance(index - startIndex, count);
                const initial = {
                  "--d": d,
                  "--a": Math.abs(d),
                  zIndex: Math.round((count - Math.abs(d)) * 10),
                } as CSSProperties;
                return (
                  <li
                    key={item.href}
                    ref={(node) => {
                      itemRefs.current[index] = node;
                    }}
                    className={styles.item}
                    role="presentation"
                    style={initial}
                  >
                    <button
                      type="button"
                      role="option"
                      aria-selected={index === selected}
                      className={styles.cart}
                      style={launching === index ? { visibility: "hidden" } : undefined}
                      onClick={() => onLoad(index)}
                      onFocus={(event) => {
                        // Only the keyboard's focus rolls the reel. A mouse or
                        // touch press focuses a button too, and moving the
                        // reel under the pointer would swallow its click.
                        if (isKeyboardFocus(event.currentTarget)) engine.goTo(index);
                      }}
                    >
                      <span
                        className={styles.artBox}
                        ref={(node) => {
                          boxRefs.current[index] = node;
                        }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element -- small static SVG, no optimization needed */}
                        <img
                          ref={(node) => {
                            artRefs.current[index] = node;
                          }}
                          className={styles.art}
                          src={`/boot-intro/cartridges/${item.art}`}
                          alt=""
                          width={168}
                          height={189}
                          draggable={false}
                        />
                      </span>
                      <span className={styles.text}>
                        <Text
                          as="span"
                          className={`${pixelFont.className} ${styles.label}`}
                          color="brand.text"
                        >
                          <Letters text={item.label} />
                        </Text>
                        <Text
                          as="span"
                          className={`${proseFont.className} ${styles.blurb}`}
                          color="brand.textMuted"
                        >
                          {item.blurb}
                        </Text>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
          {!reducedMotion && (
            <>
              <Text
                className={`${pixelFont.className} ${styles.hintKeys}`}
                fontSize="9px"
                letterSpacing="0.08em"
                color="brand.textMuted"
              >
                ↑↓ SCROLL · ENTER TO LOAD
              </Text>
              <Text
                className={`${pixelFont.className} ${styles.hintTouch}`}
                fontSize={["8px", "9px"]}
                letterSpacing="0.08em"
                color="brand.textMuted"
              >
                SWIPE · TAP TO LOAD
              </Text>
            </>
          )}
        </div>
      </div>
    );
  },
);
