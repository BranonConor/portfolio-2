"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Box, Flex, Text, useColorModeValue } from "@chakra-ui/react";
import { BootLogoCanvas } from "./BootLogoCanvas";
import { PowerOnScene, type PowerOnSceneHandle } from "./PowerOnScene";
import { CartridgeReel, type CartridgeReelHandle } from "./CartridgeReel";
import {
  CAROUSEL_QUERY,
  TILT_PERSPECTIVE_PX,
  fitConsoleAboveReel,
  type Tilt,
} from "./reelMath";
import { CursorSparkles, type CursorSparklesHandle } from "./CursorSparkles";
import { REEL_TICK_PEAK, useBootChime } from "./useBootChime";
import { pixelFont } from "./pixelFont";
import { ShellSoundButton } from "../ShellSoundButton";
import { ThemeModeButton } from "../ThemeModeButton";
import { ThemeLogo } from "../ThemeLogo";
import { SCREEN_BG, REVERSE_BOOT_STORAGE_KEY, PIXEL_CURSOR, PAPER_BG_SX } from "@/lib/consoleTheme";
import { CARTRIDGES } from "@/lib/cartridges";
import { SITE_NAME } from "@/lib/siteIdentity";

const NAME = "BRANON EUSEBIO";
const BASE_ROLE = "DESIGN ENGINEER";

// SCREEN_BG (imported above) is the console screen's own background color
// (sampled from console-shell.svg) — used once the boot logo takes over so
// the cut from "zoomed into the screen" to "letters flying in on this
// background" is seamless instead of jumping to a plain black void. It's
// deliberately preserved as part of the physical console artwork; the
// in-product shell switches to its theme-aware paper/screen palette after
// the boot sequence completes.

// A textured backdrop for the cartridge-select phase (see PAPER_BG_SX in
// consoleTheme.ts, shared with the in-product route background) — warm
// paper in light mode and a cool GBC-bezel screen in dark mode.

// Each letter spirals in oversized (right -> up -> left -> down -> center)
// and settles to size, then immediately does a couple of in-place bounces —
// cascading independently per letter (only offset by a short stagger) so the
// whole sequence stays snappy. Once every letter has cascaded through, the
// rainbow shine sweeps across the settled logo.
const STAGGER_MS = 55;
const LETTER_DURATION_MS = 480;
const SWEEP_GAP_MS = 120;
const SWEEP_DURATION_MS = 650;

// Duration of the reverse-boot "screen power-off" flash (see
// `screenOffFlashActive`) — kept short so it reads as a snappy CRT-style
// power-down beat rather than a slow fade.
const SCREEN_OFF_FLASH_MS = 360;
const REVERSE_ZOOM_MS = 580;
// Duration of the forward "screen power-on" flash (see
// `screenOnFlashActive`) — a touch longer than the power-off version since
// it has one more beat (dot -> line -> full flash -> settle, vs. the
// power-off's flash -> line -> dot), but still snappy.
const SCREEN_ON_FLASH_MS = 420;

const PLUG_IN_MS = 460;
// How long the finished boot logo (post-sweep) holds on screen before
// handing off to the destination page — gives players a beat to actually
// read the name/subtitle instead of it flashing straight through.
const POST_SWEEP_HOLD_MS = 1100;

type Phase = "select" | "booting";

/**
 * The home page's persistent "console hub" — like a real GBA, the shell
 * just idles until you load a cartridge. A cartridge-select list sits next
 * to the dormant console; picking one (click, or arrow keys + Enter) is
 * the real user gesture that unlocks audio and triggers the "power on"
 * zoom into the screen, handing off to the boot logo (fly-in letters +
 * rainbow sweep, its subtitle naming the chosen cartridge), then lands you
 * on that section. `Escape` from any other route (see PageWrapper) zooms
 * back out to this same hub, so you can load a different cartridge any
 * time. Users with `prefers-reduced-motion` get the same selector with all
 * animation skipped — choosing an item navigates immediately.
 */
export function BootIntro() {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("select");
  const [selected, setSelected] = useState(0);
  const [activating, setActivating] = useState<number | null>(null);
  const [showSubtitle, setShowSubtitle] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  // True while playing the reverse "zoom back out" that picks up when
  // arriving from a route via ESC (see PageWrapper) — the console starts
  // snapped to its fully-zoomed frame and eases back down to idle, instead
  // of just appearing at rest, so leaving a route mirrors the boot-in zoom.
  const [reverseBoot, setReverseBoot] = useState(false);
  // Gates the "INSERT CARTRIDGE" list's visibility specifically. Kept a
  // beat behind `reverseBoot` itself (see handlePowerOffComplete) so the
  // list never fades in while the console/background are still mid-way
  // through their own reverse-zoom transition — it only appears once
  // everything else has fully settled at rest.
  //
  // Defaults to `false` (not `true`) deliberately: this is the *safe*
  // resting state for every fresh mount, reverse-boot or not. If it
  // defaulted to `true`, any render that slips out before the reverse-boot
  // layout effect below has run — e.g. a fast-refresh/dev double-render,
  // or a route transition that briefly re-renders this tree — would paint
  // the list visible for a frame even mid-zoom, which is exactly the
  // "flash" this component exists to prevent. Starting hidden and only
  // ever explicitly flipping it on (see the effect below, and
  // `handlePowerOffComplete`) means there's no code path that shows it
  // early by accident.
  const [cartridgeUiReady, setCartridgeUiReady] = useState(false);
  // Server-render the same selector that becomes interactive after hydration.
  // The layout effect below flips this before paint so reverse-boot arrivals
  // can still keep the selector gated until their transition completes.
  const [clientStateReady, setClientStateReady] = useState(false);
  // Gates the boot logo's backdrop specifically: flips `true` once the
  // power-on flash (see `screenOnFlashActive`) has finished revealing the
  // paper backdrop the logo sequence itself plays on.
  const [bootFlickLit, setBootFlickLit] = useState(false);
  const bootFlickTimeoutRef = useRef<number | null>(null);
  // Plays a brief "CRT power-on" flash (a bright dot -> a thin horizontal
  // line -> a full-screen flash -> settles to paper) right as the zoom-in
  // completes and the boot logo takes over — the mirror of
  // `screenOffFlashActive` below, so powering on reads as the screen
  // switching on rather than an abrupt color swap. The boot logo itself is
  // held hidden until this finishes (see the shared opacity toggle further
  // down), so the two beats read in the right order: screen on, then the
  // logo appears.
  const [screenOnFlashActive, setScreenOnFlashActive] = useState(false);
  // Plays a brief "CRT power-off" flash (bright flash -> collapses to a
  // thin horizontal line -> pinches to a dot and fades to black) right as
  // the reverse-boot flow begins, so leaving a route back to the console
  // reads as the screen actually switching off rather than an abrupt color
  // swap. The zoom-out itself (`powerOff()` on the scene) is held until
  // this finishes, so the two beats read in the right order: screen off,
  // then camera pulls back.
  const [screenOffFlashActive, setScreenOffFlashActive] = useState(false);
  const { unlock, playLetterTwinkle, playSparkle, playMoveBlip, muted, toggleMute } =
    useBootChime();
  const powerOnRef = useRef<PowerOnSceneHandle>(null);
  const cursorSparklesRef = useRef<CursorSparklesHandle>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const bootInkColor = useColorModeValue("#332C1C", "#E8E8E8");
  const reelRef = useRef<CartridgeReelHandle>(null);
  const [flightStart, setFlightStart] = useState<{
    left: number;
    top: number;
    width: number;
    height: number;
    // How the cartridge was leaning when picked, so the flight starts from
    // that pose and straightens as it goes instead of snapping upright.
    tilt: Tilt;
  } | null>(null);
  const [consoleAnchor, setConsoleAnchor] = useState<{
    x: number;
    y: number;
  } | null>(null);

  useEffect(() => {
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mql.matches);
  }, []);

  // On arriving at "/" from another route via ESC (see PageWrapper), the
  // console should visibly zoom back OUT to its idle resting frame instead
  // of just appearing there — the reverse of the cartridge power-on zoom.
  // Runs as a layout effect (before paint) so the console snaps to its
  // zoomed-in frame before the browser ever paints the normal idle one,
  // avoiding a one-frame flash of "idle" before jumping to "zoomed".
  useLayoutEffect(() => {
    if (typeof window === "undefined") return;
    const hasFlag = window.sessionStorage.getItem(REVERSE_BOOT_STORAGE_KEY);
    setClientStateReady(true);
    if (!hasFlag) {
      // Not arriving via the reverse-zoom flow (a normal fresh landing on
      // "/") — reveal the list right away rather than leaving it stuck at
      // its hidden default.
      setCartridgeUiReady(true);
      return;
    }
    // Reduced-motion visitors just land on the normal idle screen — nothing
    // to reverse-animate.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.sessionStorage.removeItem(REVERSE_BOOT_STORAGE_KEY);
      setCartridgeUiReady(true);
      return;
    }

    setReverseBoot(true);
    setScreenOffFlashActive(true);
    powerOnRef.current?.snapZoomedIn();
    // Let the power-off flash play out fully before the console starts
    // zooming back out — reads as "screen switches off, then the camera
    // pulls away from it" instead of both happening at once.
    const flashTimeout = window.setTimeout(() => {
      setScreenOffFlashActive(false);
      powerOnRef.current?.powerOff();
    }, SCREEN_OFF_FLASH_MS);
    // Mirror the known zoom duration in state as well as listening for the
    // renderer callback. This prevents a throttled/missed animation frame from
    // leaving the root screen gated behind `reverseBoot`.
    const settleTimeout = window.setTimeout(() => {
      setScreenOffFlashActive(false);
      setReverseBoot(false);
      window.sessionStorage.removeItem(REVERSE_BOOT_STORAGE_KEY);
    }, SCREEN_OFF_FLASH_MS + REVERSE_ZOOM_MS);
    const revealTimeout = window.setTimeout(() => {
      setCartridgeUiReady(true);
    }, SCREEN_OFF_FLASH_MS + REVERSE_ZOOM_MS + 420);
    return () => {
      window.clearTimeout(flashTimeout);
      window.clearTimeout(settleTimeout);
      window.clearTimeout(revealTimeout);
    };
  }, []);

  const handlePowerOffComplete = useCallback(() => {
    setReverseBoot(false);
    // The console's transform finishing is only part of the picture — the
    // overlay's own background also cross-fades (0.4s) from the solid
    // screen color back to the paper backdrop once `reverseBoot` flips.
    // Wait for that fade to fully settle too before revealing the
    // cartridge list, so it can never appear to pop in mid-transition.
    window.setTimeout(() => setCartridgeUiReady(true), 420);
  }, []);

  // Lock the page underneath from scrolling while this overlay is mounted —
  // it's a full-viewport experience, so the landing content behind it
  // shouldn't be reachable via scroll until the overlay is dismissed/unmounts.
  useEffect(() => {
    const { body } = document;
    const previousOverflow = body.style.overflow;
    body.style.overflow = "hidden";
    return () => {
      body.style.overflow = previousOverflow;
    };
  }, []);

  // On wide screens the cartridge picker sits a fixed 48px to the right of the
  // console's rendered right edge, rather than a percentage-based gap, so the
  // pair reads as a tight, deliberate group at any viewport size. The
  // console's on-screen box is derived analytically (its aspect ratio +
  // height budget + the -16% translateX applied to its full-bleed layer)
  // rather than measured via ref, since the shell tilts/bobs continuously
  // and measuring its live rect would make the picker jitter every frame.
  const [listLeftPx, setListLeftPx] = useState<number | null>(null);
  // Below ~1170px there isn't quite enough room for the console + picker pair
  // to breathe at the wide-desktop offsets, so the whole group shifts further
  // left.
  const [isCompactDesktop, setIsCompactDesktop] = useState(false);
  // On phones and tablets (1024px and narrower) the picker is a horizontal
  // row along the bottom of the screen. The console shrinks a tad and moves
  // up so it sits clear above it: this is how far, and by how much.
  const [carouselConsole, setCarouselConsole] = useState<{
    scale: number;
    y: number;
  } | null>(null);

  // Runs as a layout effect (before paint) rather than a regular effect —
  // otherwise the console/picker render once with their un-measured
  // defaults (`listLeftPx: null`, etc.) and then visibly "scoot" into their
  // real positions a frame later once this recomputes on mount.
  useLayoutEffect(() => {
    const COMPACT_DESKTOP_MQL = "(max-width: 1170px)";
    const CONSOLE_ASPECT = 959 / 1418; // console-shell.svg intrinsic ratio
    const CONSOLE_TRANSLATE_FRACTION = 0.16; // matches translateX(-16%) below
    const COMPACT_EXTRA_SHIFT_PX = 120; // additional leftward shift under 1170px
    const CONSOLE_NUDGE_FRACTION = 0.02; // matches the -2% nudge applied while zooming/plugging in
    const LIST_GAP_PX = 48;

    const carouselMql = window.matchMedia(CAROUSEL_QUERY);
    const compactMql = window.matchMedia(COMPACT_DESKTOP_MQL);

    const recompute = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const consoleHeight = Math.min(vh * 0.64, 560);
      const desktop = !carouselMql.matches;
      const compact = desktop && compactMql.matches;
      setIsCompactDesktop(compact);

      // The "plug it into the top of the console" flight target — anchored
      // near the top edge of the shell silhouette, at whatever horizontal
      // position the console will have settled into once the nudge (that
      // kicks in alongside the plug-in/zoom) finishes.
      const desktopExtraShift = compact ? COMPACT_EXTRA_SHIFT_PX : 0;
      const anchorX = desktop
        ? vw * 0.5 - vw * CONSOLE_NUDGE_FRACTION - desktopExtraShift
        : vw * 0.5;
      const anchorY = vh * 0.5 - consoleHeight * 0.5 + 26;
      setConsoleAnchor({ x: anchorX, y: anchorY });

      if (!desktop) {
        setListLeftPx(null);
        setCarouselConsole(fitConsoleAboveReel(vh, consoleHeight));
        return;
      }
      setCarouselConsole(null);
      const consoleWidth = consoleHeight * CONSOLE_ASPECT;
      const consoleCenterX = vw * 0.5 - vw * CONSOLE_TRANSLATE_FRACTION - desktopExtraShift;
      const consoleRight = consoleCenterX + consoleWidth / 2;
      setListLeftPx(consoleRight + LIST_GAP_PX);
    };

    recompute();
    window.addEventListener("resize", recompute);
    carouselMql.addEventListener("change", recompute);
    compactMql.addEventListener("change", recompute);
    return () => {
      window.removeEventListener("resize", recompute);
      carouselMql.removeEventListener("change", recompute);
      compactMql.removeEventListener("change", recompute);
    };
  }, []);

  const cartridge = activating !== null ? CARTRIDGES[activating] : null;
  const role = cartridge ? `${BASE_ROLE} * ${cartridge.label}` : BASE_ROLE;

  const roleContainerVariants = useMemo(
    () => ({
      hidden: {
        opacity: reducedMotion ? 1 : 0,
        scale: reducedMotion ? 1 : 0.95,
      },
      visible: {
        opacity: 1,
        scale: reducedMotion ? 1 : [0.95, 1.025, 1],
        transition: {
          duration: reducedMotion ? 0 : 0.18,
          times: reducedMotion ? undefined : [0, 0.68, 1],
          ease: "easeOut",
        },
      },
    }),
    [reducedMotion],
  );

  // Each time a different cartridge settles in the middle of the reel (scroll,
  // swipe, arrow keys or tabbing, either way round, including the wrap) it
  // gets one short navigation tick, a touch louder than the same blip used
  // elsewhere on the site. The reel reports a change once, never per input
  // event or frame, and never on arrival or on launch. If audio isn't
  // unlocked yet the tick is simply skipped (see `playMoveBlip`) rather than
  // saved up to fire all at once.
  const selectCartridge = useCallback(
    (index: number) => {
      if (selected !== index) void playMoveBlip(REEL_TICK_PEAK);
      setSelected(index);
    },
    [selected, playMoveBlip]
  );

  // Scrolling or swiping can't unlock audio (browsers only count a click, a
  // tap or a key press), so the first of those, anywhere on the home screen,
  // does it quietly in the background, and the ticks work from then on.
  useEffect(() => {
    const events = ["pointerdown", "keydown", "touchend"] as const;
    let done = false;
    const detach = () => {
      events.forEach((name) => window.removeEventListener(name, prime, true));
    };
    function prime() {
      if (done) return;
      void unlock().then((running) => {
        if (running && !done) {
          done = true;
          detach();
        }
      });
    }
    events.forEach((name) => window.addEventListener(name, prime, true));
    return () => {
      done = true;
      detach();
    };
  }, [unlock]);

  const loadCartridge = useCallback(
    (index: number) => {
      if (activating !== null) return;

      if (reducedMotion) {
        router.push(CARTRIDGES[index].href);
        return;
      }

      // Snapshot where the chosen cartridge sits on screen right now, so the
      // "plug it into the console" flight starts from that very cartridge,
      // wherever the reel has put it.
      const pose = reelRef.current?.getArtPose(index);
      setFlightStart(
        pose
          ? {
              left: pose.rect.left,
              top: pose.rect.top,
              width: pose.rect.width,
              height: pose.rect.height,
              tilt: pose.tilt,
            }
          : null
      );

      setSelected(index);
      setActivating(index);
      // Audio unlock happens synchronously in this gesture handler (not
      // after the plug-in flight's timeout) to stay within the browser's
      // user-activation window for autoplay policies.
      unlock();

      window.setTimeout(
        () => {
          powerOnRef.current?.powerOn();
        },
        pose ? PLUG_IN_MS : 0
      );
    },
    [activating, reducedMotion, router, unlock]
  );

  useEffect(() => {
    if (phase !== "select" || reducedMotion || reverseBoot) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (activating !== null) return;
      if (
        event.key === "ArrowDown" ||
        event.key === "ArrowRight" ||
        event.key === "s" ||
        event.key === "S"
      ) {
        event.preventDefault();
        reelRef.current?.step(1);
      } else if (
        event.key === "ArrowUp" ||
        event.key === "ArrowLeft" ||
        event.key === "w" ||
        event.key === "W"
      ) {
        event.preventDefault();
        reelRef.current?.step(-1);
      } else if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        loadCartridge(selected);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [phase, reducedMotion, reverseBoot, selected, activating, loadCartridge]);

  // The zoom-into-screen transition (from PowerOnScene) finishing is what
  // hands off to the boot logo sequence. Rather than an instant color cut,
  // this now plays the same CRT-style power-on flash used for the reverse
  // (ESC) power-off — a dot growing into a line, flashing bright, then
  // settling to the paper backdrop the logo sequence plays on — with the
  // logo itself held hidden until the flash finishes (see the shared
  // opacity toggle further down).
  const handlePowerOnComplete = useCallback(() => {
    setPhase((current) => {
      if (current !== "select") return current;
      setScreenOnFlashActive(true);
      if (bootFlickTimeoutRef.current !== null) {
        window.clearTimeout(bootFlickTimeoutRef.current);
      }
      bootFlickTimeoutRef.current = window.setTimeout(() => {
        setScreenOnFlashActive(false);
        setBootFlickLit(true);
      }, SCREEN_ON_FLASH_MS);
      return "booting";
    });
  }, []);

  useEffect(
    () => () => {
      if (bootFlickTimeoutRef.current !== null) {
        window.clearTimeout(bootFlickTimeoutRef.current);
      }
    },
    []
  );

  const handleLetterStart = useCallback(
    (index: number, total: number) => {
      playLetterTwinkle(index, total);
    },
    [playLetterTwinkle]
  );

  const handleSweepStart = useCallback(() => {
    playSparkle();
    setShowSubtitle(true);
    if (reducedMotion) return;
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        const bounds = subtitleRef.current?.getBoundingClientRect();
        if (!bounds) return;
        cursorSparklesRef.current?.burstAround(bounds);
      });
    });
  }, [playSparkle, reducedMotion]);

  const handleSweepComplete = useCallback(() => {
    if (!cartridge) return;
    window.setTimeout(() => router.push(cartridge.href), POST_SWEEP_HOLD_MS);
  }, [cartridge, router]);

  // Paper shows for the idle main menu, and again once the boot logo's
  // screen has "flicked on" (bootFlickLit) — except during the reverse
  // zoom-out, which stays on SCREEN_BG throughout so it lands seamlessly
  // on the console's own dark-green screen artwork.
  const showPaperScreen =
    reverseBoot && !cartridgeUiReady
      ? false
      : phase === "select" || bootFlickLit;
  const showHomeChrome =
    phase === "select" && !screenOffFlashActive && !screenOnFlashActive;
  const showCartridgeSelector =
    activating === null && (!clientStateReady || cartridgeUiReady);

  return (
    <Box
      position="fixed"
      inset={0}
      zIndex={9999}
      bg={showPaperScreen ? undefined : SCREEN_BG}
      sx={{
        cursor: PIXEL_CURSOR,
        ...(showPaperScreen ? PAPER_BG_SX : {}),
      }}
      // Both directions now play their own dedicated CRT-flash overlay
      // (screenOnFlashActive / screenOffFlashActive, rendered below) to
      // carry the actual color transition, so this background swap itself
      // stays an instant, un-transitioned cut in both cases — a lingering
      // CSS fade here would double up with the flash and read as mushy.
      // The one case that *does* still ease is the reverse (ESC) path's
      // final settle: once the zoom-out completes and `reverseBoot` flips
      // false, the idle "select" screen's paper tone eases in, since
      // there's no flash overlay covering that particular beat.
      transition={
        phase === "select" && !reverseBoot ? "background-color 0.4s ease" : "none"
      }
      display="flex"
      alignItems="center"
      justifyContent="center"
      overflow="hidden"
      role="region"
      aria-label="Console home screen"
    >
      <CursorSparkles ref={cursorSparklesRef} />
      <Box
        as={Link}
        href="/"
        aria-label={`${SITE_NAME} home`}
        position="fixed"
        top={4}
        left={4}
        zIndex={30}
        display="flex"
        alignItems="center"
        justifyContent="center"
        opacity={showHomeChrome ? 0.9 : 0}
        pointerEvents={showHomeChrome ? "auto" : "none"}
        transition="opacity 0.15s ease"
        // Phones and tablets keep the screen for the console and the reel.
        sx={{ "@media (max-width: 1024px)": { display: "none" } }}
        _hover={{ opacity: 1 }}
        _focusVisible={{
          outline: "2px solid",
          outlineColor: CARTRIDGES[selected].color,
          outlineOffset: "3px",
          borderRadius: "3px",
        }}
      >
        <ThemeLogo />
      </Box>
      <Flex
        position="fixed"
        top="12px"
        right="12px"
        zIndex={30}
        alignItems="center"
        gap={0}
        opacity={showHomeChrome ? 1 : 0}
        pointerEvents={showHomeChrome ? "auto" : "none"}
        transition="opacity 0.15s ease"
      >
        <ShellSoundButton
          accentColor={CARTRIDGES[selected].color}
          muted={muted}
          onToggle={toggleMute}
        />
        <ThemeModeButton accentColor={CARTRIDGES[selected].color} />
      </Flex>

      {screenOffFlashActive && (
        <>
          {/* Classic CRT-style "power off": a bright instant flash, then the
              screen collapses vertically to a thin line, then pinches
              horizontally to a point and fades to black — before the
              console starts zooming back out (see the layout effect above).
              A plain <style> tag matches the pattern used by
              CursorSparkles.tsx for this kind of one-off keyframe. */}
          <style>{`
            @keyframes boot-screen-off-flash {
              0% { transform: scaleY(1) scaleX(1); background: #fdfaf2; opacity: 1; }
              22% { transform: scaleY(1) scaleX(1); background: #fdfaf2; opacity: 1; }
              55% { transform: scaleY(0.035) scaleX(1); background: #14110a; opacity: 1; }
              80% { transform: scaleY(0.035) scaleX(1); background: #000; opacity: 1; }
              100% { transform: scaleY(0.035) scaleX(0); background: #000; opacity: 0; }
            }
          `}</style>
          <Box
            aria-hidden="true"
            position="fixed"
            inset={0}
            zIndex={20}
            pointerEvents="none"
            transformOrigin="center"
            sx={{
              animation: `boot-screen-off-flash ${SCREEN_OFF_FLASH_MS}ms ease-in forwards`,
            }}
          />
        </>
      )}

      {screenOnFlashActive && (
        <>
          {/* The mirror of the power-off flash above: a black dot grows
              into a thin horizontal line, then flashes bright white, then
              settles to the paper backdrop the boot logo plays on — read as
              the screen switching back on, right as the zoom-in finishes
              (see handlePowerOnComplete). */}
          <style>{`
            @keyframes boot-screen-on-flash {
              0% { transform: scaleY(0.035) scaleX(0); background: #000; opacity: 1; }
              20% { transform: scaleY(0.035) scaleX(1); background: #000; opacity: 1; }
              45% { transform: scaleY(0.035) scaleX(1); background: #fdfaf2; opacity: 1; }
              72% { transform: scaleY(1) scaleX(1); background: #fdfaf2; opacity: 1; }
              100% { transform: scaleY(1) scaleX(1); background: var(--chakra-colors-brand-bg); opacity: 1; }
            }
          `}</style>
          <Box
            aria-hidden="true"
            position="fixed"
            inset={0}
            zIndex={20}
            pointerEvents="none"
            transformOrigin="center"
            sx={{
              animation: `boot-screen-on-flash ${SCREEN_ON_FLASH_MS}ms ease-out forwards`,
            }}
          />
        </>
      )}

      {/* Hides the console/logo scene entirely while either flash plays —
          otherwise the flash bar (shrinking down to a line on power-off, or
          growing out from one on power-on) would reveal the zoomed-in
          console or the boot logo peeking through above/below it,
          undermining the "screen switching on/off" read. It reappears the
          instant each flash finishes and the real zoom/logo transform
          takes over. */}
      <Box
        opacity={screenOffFlashActive || screenOnFlashActive ? 0 : 1}
        width="100%"
        height="100%"
        position="relative"
      >
        <AnimatePresence mode="wait">
        {phase === "select" ? (
          <Box
            key="select"
            as={motion.div}
            position="relative"
            width="100%"
            height="100%"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.25 } }}
          >
            {/*
              The console fills the whole screen as a background layer —
              rather than being boxed into a small side panel — so its idle
              tilt has room to move without clipping, and the "zoom into
              the screen" transition genuinely takes over the full
              viewport instead of just a small window.
            */}
            <Box
              position="absolute"
              inset={0}
              pointerEvents={activating !== null ? "none" : "auto"}
              // Before the layout effect has measured anything (server render,
              // first paint) the stylesheet puts the console where it will
              // settle, so nothing scoots into place afterwards.
              sx={{
                "@media not all and (max-width: 1024px)": {
                  transform: "translateX(-16%)",
                },
                "@media (min-width: 1025px) and (max-width: 1170px)": {
                  transform: "translateX(calc(-16% - 120px))",
                },
                "@media (max-width: 1024px)": {
                  transform: "translateY(-9%) scale(0.9)",
                },
              }}
              style={{
                transform:
                  listLeftPx !== null
                    ? `translateX(calc(${activating !== null ? "-2%" : "-16%"} - ${
                        isCompactDesktop ? 120 : 0
                      }px))`
                    : activating !== null
                      ? "none"
                      : carouselConsole
                        ? `translateY(${carouselConsole.y}px) scale(${carouselConsole.scale})`
                        : undefined,
                transition: activating !== null ? "transform 580ms ease-in" : undefined,
              }}
            >
              <PowerOnScene
                ref={powerOnRef}
                onPowerOn={() => {}}
                onPowerOnComplete={handlePowerOnComplete}
                onPowerOffComplete={handlePowerOffComplete}
              />
            </Box>

            {/* The cartridge picker: a looping reel of cartridges that float by
                and grow as they reach the middle, with their labels beside
                (wide screens, a column to the right of the console) or
                beneath (phones and tablets, a row along the bottom). See
                CartridgeReel. */}
            <CartridgeReel
              ref={reelRef}
              items={CARTRIDGES}
              selected={selected}
              onSelect={selectCartridge}
              onLoad={loadCartridge}
              visible={showCartridgeSelector}
              launching={activating}
              reducedMotion={reducedMotion}
              placement={
                listLeftPx !== null
                  ? {
                      left: listLeftPx,
                      top: isCompactDesktop ? "calc(50% + 60px)" : "50%",
                    }
                  : undefined
              }
            />

            {/* The "plug it into the console" flight — a clone of the chosen
                cartridge that detaches and flies from wherever it was in the
                reel to the top of the console shell, shrinking as it "plugs
                in", right before the zoom-into-screen takes over. */}
            {activating !== null && flightStart && consoleAnchor && (
              <Box
                as={motion.img}
                src={`/boot-intro/cartridges/${CARTRIDGES[activating].art}`}
                alt=""
                style={{
                  position: "fixed",
                  left: flightStart.left,
                  top: flightStart.top,
                  width: flightStart.width,
                  height: flightStart.height,
                  zIndex: 20,
                  pointerEvents: "none",
                }}
                initial={{
                  x: 0,
                  y: 0,
                  scale: 1,
                  rotate: flightStart.tilt.z,
                  rotateX: flightStart.tilt.x,
                  rotateY: flightStart.tilt.y,
                  transformPerspective: TILT_PERSPECTIVE_PX,
                  opacity: 1,
                }}
                animate={{
                  x:
                    consoleAnchor.x -
                    (flightStart.left + flightStart.width / 2),
                  y:
                    consoleAnchor.y -
                    (flightStart.top + flightStart.height / 2),
                  scale: 0.32,
                  rotate: 0,
                  rotateX: 0,
                  rotateY: 0,
                  opacity: [1, 1, 0],
                  transition: {
                    duration: PLUG_IN_MS / 1000,
                    ease: "easeIn",
                    opacity: { times: [0, 0.75, 1] },
                  },
                }}
              />
            )}
          </Box>
        ) : (
          <Box
            key="booting"
            as={motion.div}
            position="relative"
            width="100%"
            height="100%"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.2 } }}
          >
            {/* Held unmounted (not just hidden) until the power-on flash
                finishes — BootLogoCanvas drives its letter cascade off its
                own mount time, so mounting it early would let that timing
                run invisibly behind the flash and reveal a
                partway-finished cascade the instant it lifts. */}
            {!screenOnFlashActive && (
              <BootLogoCanvas
                label={NAME}
                staggerMs={STAGGER_MS}
                letterDurationMs={LETTER_DURATION_MS}
                sweepGapMs={SWEEP_GAP_MS}
                sweepDurationMs={SWEEP_DURATION_MS}
                inkColor={bootInkColor}
                onLetterStart={handleLetterStart}
                onSweepStart={handleSweepStart}
                onSweepComplete={handleSweepComplete}
              />
            )}
            {showSubtitle && (
              <Box
                as={motion.div}
                position="absolute"
                top="58%"
                left={0}
                right={0}
                textAlign="center"
                pointerEvents="none"
                initial="hidden"
                animate="visible"
                variants={roleContainerVariants}
              >
                <Text
                  ref={subtitleRef}
                  className={pixelFont.className}
                  display="inline-block"
                  fontSize={["8px", "10px", "12px"]}
                  letterSpacing={["0.16em", "0.18em", "0.2em"]}
                  color="brand.textMuted"
                >
                  {role}
                </Text>
              </Box>
            )}

          </Box>
        )}
        </AnimatePresence>
      </Box>
    </Box>
  );
}
