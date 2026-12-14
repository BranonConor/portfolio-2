"use client";

import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef } from "react";
import { Box } from "@chakra-ui/react";

// Minimum time between spawned pixels while the pointer is moving — keeps
// the trail readable as distinct chunky squares rather than a smear.
const SPAWN_INTERVAL_MS = 45;
const PARTICLE_LIFETIME_MS = 550;
const PIXEL_SIZE = 4; // px — chunky, matching the 8-bit cursor's block size
const PIXEL_COLORS = [
  "#D50A9C",
  "#711CF9",
  "#ABCD37",
  "#FCD737",
  "#0590B5",
  "#E10438",
  "#EE8102",
];

function randomPixelColor() {
  return PIXEL_COLORS[Math.floor(Math.random() * PIXEL_COLORS.length)];
}

export type CursorSparklesHandle = {
  burstAround: (bounds: {
    left: number;
    top: number;
    width: number;
    height: number;
  }) => void;
};

/**
 * A trail of small square "pixels" that spawn as the pointer moves and
 * quickly drift/fade away — an 8-bit flourish to accompany the pixel-art
 * cursor. Scoped to the boot intro overlay only (mounted/unmounted with
 * it). Particles are plain DOM nodes animated with CSS, not React state,
 * since the pointer can spawn many of these a second.
 */
export const CursorSparkles = forwardRef<CursorSparklesHandle>(
  function CursorSparkles(_, ref) {
    const layerRef = useRef<HTMLDivElement>(null);

    const spawnParticle = useCallback(
      ({
        x,
        y,
        dx,
        dy,
        size = PIXEL_SIZE,
        lifetime = PARTICLE_LIFETIME_MS,
      }: {
        x: number;
        y: number;
        dx: number;
        dy: number;
        size?: number;
        lifetime?: number;
      }) => {
        const layer = layerRef.current;
        if (!layer) return;

        const particle = document.createElement("div");
        particle.style.position = "fixed";
        particle.style.left = `${x}px`;
        particle.style.top = `${y}px`;
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        particle.style.background = randomPixelColor();
        particle.style.pointerEvents = "none";
        particle.style.setProperty("--dx", `${dx}px`);
        particle.style.setProperty("--dy", `${dy}px`);
        particle.style.animation = `boot-cursor-sparkle ${lifetime}ms steps(6, end) forwards`;

        const remove = () => particle.remove();
        particle.addEventListener("animationend", remove);
        window.setTimeout(remove, lifetime + 200);
        layer.appendChild(particle);
      },
      [],
    );

    useImperativeHandle(
      ref,
      () => ({
        burstAround(bounds) {
          if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
          const anchors = [
            { x: 0.18, y: 0, normalX: 0, normalY: -1 },
            { x: 0.5, y: 0, normalX: 0, normalY: -1 },
            { x: 0.82, y: 0, normalX: 0, normalY: -1 },
            { x: 1, y: 0.28, normalX: 1, normalY: 0 },
            { x: 1, y: 0.72, normalX: 1, normalY: 0 },
            { x: 0.82, y: 1, normalX: 0, normalY: 1 },
            { x: 0.5, y: 1, normalX: 0, normalY: 1 },
            { x: 0.18, y: 1, normalX: 0, normalY: 1 },
            { x: 0, y: 0.72, normalX: -1, normalY: 0 },
            { x: 0, y: 0.28, normalX: -1, normalY: 0 },
          ];

          anchors.forEach(({ x, y, normalX, normalY }) => {
            const anchorX = bounds.left + bounds.width * x;
            const anchorY = bounds.top + bounds.height * y;
            const startGap = 6 + Math.random() * 4;
            const distance = 12 + Math.random() * 12;
            const tangentJitter = (Math.random() - 0.5) * 5;
            spawnParticle({
              x: anchorX + normalX * startGap - normalY * tangentJitter,
              y: anchorY + normalY * startGap + normalX * tangentJitter,
              dx: normalX * distance,
              dy: normalY * distance,
              size: 3 + Math.round(Math.random()),
              lifetime: 380 + Math.round(Math.random() * 120),
            });
          });
        },
      }),
      [spawnParticle],
    );

    useEffect(() => {
      const layer = layerRef.current;
      if (!layer || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      let lastSpawn = 0;

      const handlePointerMove = (event: PointerEvent) => {
        const now = performance.now();
        if (now - lastSpawn < SPAWN_INTERVAL_MS) return;
        lastSpawn = now;

        const dx = (Math.random() - 0.5) * 26;
        const dy = -10 - Math.random() * 18;
        spawnParticle({ x: event.clientX, y: event.clientY, dx, dy });
      };

      window.addEventListener("pointermove", handlePointerMove);

      return () => {
        window.removeEventListener("pointermove", handlePointerMove);
        layer.replaceChildren();
      };
    }, [spawnParticle]);

    return (
      <>
        <Box
          ref={layerRef}
          position="fixed"
          inset={0}
          pointerEvents="none"
          zIndex={3}
          aria-hidden="true"
        />
        <style>{`
          @keyframes boot-cursor-sparkle {
            0% {
              transform: translate(-50%, -50%) scale(1);
              opacity: 0.9;
            }
            100% {
              transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) scale(0.2);
              opacity: 0;
            }
          }
        `}</style>
      </>
    );
  },
);
