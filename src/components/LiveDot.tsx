"use client";

import { useEffect, useRef } from "react";
import { Box, type BoxProps } from "@chakra-ui/react";
import {
  getSharedSparkleLayer,
  spawnSparkle,
  trailDrift,
} from "@/components/boot-intro/sparkles";

// Sparse on purpose: a pixel every quarter to half second, so it reads as a
// flicker of flame rather than a fountain.
const MIN_GAP_MS = 240;
const MAX_GAP_MS = 520;

/**
 * The small green dot that marks a current role. Every so often it lets go of
 * a pixel from the same rainbow trail that follows the cursor, drifting up
 * like a tiny flame. Nothing is emitted with reduced motion on, while the dot
 * is off screen, or while the tab is hidden.
 */
export const LiveDot = (props: BoxProps) => {
  const dotRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer = 0;

    const emit = () => {
      const dot = dotRef.current;
      if (dot && document.visibilityState === "visible") {
        const box = dot.getBoundingClientRect();
        const onScreen =
          box.bottom > 0 &&
          box.top < window.innerHeight &&
          box.right > 0 &&
          box.left < window.innerWidth;
        if (onScreen) {
          spawnSparkle(getSharedSparkleLayer(), {
            x: box.left + box.width / 2 + (Math.random() - 0.5) * 3,
            y: box.top + box.height / 2 + (Math.random() - 0.5) * 3,
            ...trailDrift(),
          });
        }
      }
      schedule();
    };

    const schedule = () => {
      timer = window.setTimeout(
        emit,
        MIN_GAP_MS + Math.random() * (MAX_GAP_MS - MIN_GAP_MS),
      );
    };

    // Starts or stops with the reduced-motion setting, even if it changes
    // while the page is open.
    const sync = () => {
      window.clearTimeout(timer);
      if (!reduceMotion.matches) schedule();
    };

    sync();
    reduceMotion.addEventListener("change", sync);
    return () => {
      window.clearTimeout(timer);
      reduceMotion.removeEventListener("change", sync);
    };
  }, []);

  return (
    <Box
      ref={dotRef}
      as="span"
      aria-hidden="true"
      display="block"
      width="6px"
      height="6px"
      borderRadius="full"
      bg="#22c55e"
      flexShrink={0}
      {...props}
    />
  );
};
