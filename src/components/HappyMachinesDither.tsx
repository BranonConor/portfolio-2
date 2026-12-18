"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import { proseFont } from "./proseFont";
import styles from "./HappyMachinesDither.module.css";
import {
  buildAsciiBatches,
  heroClusters,
  type DitherKind,
} from "./heroGlyphClusters";

type Corner = "tl" | "tr" | "bl" | "br";

interface Crop {
  corner: Corner;
  cluster: (typeof heroClusters)[keyof typeof heroClusters];
  kind: DitherKind;
  // The window onto the hero's face art: x, y, width, height in its units.
  window: [number, number, number, number];
}

// Which slice of the hero's dither lands in which corner. The slices are
// chosen so the densest glyphs sit in the corner and thin out toward the card.
// The copy sits on the left, so those two corners are cropped to a short band
// that stays inside the card's top and bottom padding, clear of the text. The
// right-hand corners are kept short too, so they stay clear of the face.
const CROPS: Crop[] = [
  {
    corner: "tl",
    cluster: heroClusters.starCuriousBrow,
    kind: "annotation",
    window: [116.7, 74.8, 13, 3],
  },
  {
    corner: "tr",
    cluster: heroClusters.greaterSurpriseBrow,
    kind: "annotation",
    window: [68, 74.5, 12.5, 5.6],
  },
  {
    corner: "bl",
    cluster: heroClusters.starTear,
    kind: "tear",
    window: [126.8, 104.6, 6, 3],
  },
  {
    // The sparkles radiate from the corner: this is the strip of the ring that
    // lies just above and left of its center, along the bottom edge.
    corner: "br",
    cluster: heroClusters.greaterJoy,
    kind: "joy",
    window: [56.6, 90.4, 13.4, 5.1],
  },
];

/**
 * Restrained dithered glyphs in the corners of a card, cropped from the
 * HappyMachines hero's "expressions" (brows, tears, sparkles). They use the
 * hero's own geometry, glyphs and stepped keyframes. They animate only while
 * on screen and in a visible tab, and sit still for visitors who ask their
 * device for reduced motion. Decorative only.
 */
export const HappyMachinesDither: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = ref.current;
    if (!layer) return;

    let onScreen = true;
    const sync = () => {
      layer.dataset.active = String(
        onScreen && document.visibilityState !== "hidden",
      );
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        sync();
      },
      { threshold: 0.05 },
    );
    observer.observe(layer);
    document.addEventListener("visibilitychange", sync);
    sync();

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return (
    <div
      ref={ref}
      className={`${styles.layer} ${proseFont.className}`}
      aria-hidden="true"
    >
      {CROPS.map(({ corner, cluster, kind, window: [x, y, w, h] }) => (
        <svg
          key={corner}
          className={`${styles.crop} ${styles[corner]} ${kind === "joy" ? styles.sparse : ""}`}
          viewBox={`${x} ${y} ${w} ${h}`}
          style={{ "--w": w, "--h": h } as CSSProperties}
          focusable="false"
        >
          <g className={kind === "annotation" ? styles.crawl : undefined}>
            {buildAsciiBatches(cluster.dots, cluster.seed, kind).map(
              (batch, index) => (
                <text
                  key={`${batch.phase ?? "none"}-${batch.opacity}`}
                  className={[
                    styles.cell,
                    batch.phase !== null ? styles[`phase${batch.phase}`] : "",
                    kind === "joy" ? styles.sparkle : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  x={batch.x.join(" ")}
                  y={batch.y.join(" ")}
                  fontSize={0.8}
                  style={
                    {
                      "--cell-opacity": batch.opacity,
                      "--cell-delay": `${index * -0.13}s`,
                    } as CSSProperties
                  }
                >
                  {batch.glyphs}
                </text>
              ),
            )}
          </g>
        </svg>
      ))}
    </div>
  );
};
