import { EUSEBIO_COLORS } from "@/lib/eusebioColors";

// The cursor's pixel trail, as plain functions so anything else that wants a
// puff of the same pixels (the live-role dots on the About page) can make the
// very same particles rather than a lookalike.

// Chunky squares, matching the 8-bit cursor's block size.
export const SPARKLE_SIZE = 4;
export const SPARKLE_LIFETIME_MS = 550;

export const SPARKLE_KEYFRAMES = `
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
`;

export interface SparkleOptions {
  x: number;
  y: number;
  dx: number;
  dy: number;
  size?: number;
  lifetime?: number;
}

const randomSparkleColor = () =>
  EUSEBIO_COLORS[Math.floor(Math.random() * EUSEBIO_COLORS.length)];

/**
 * Drops one pixel into `layer` (a fixed, click-through element that fills the
 * viewport) at viewport position x/y. It drifts by dx/dy while it fades, then
 * removes itself. Plain DOM and CSS rather than React state, since a moving
 * pointer can spawn many of these a second.
 */
export function spawnSparkle(
  layer: HTMLElement,
  {
    x,
    y,
    dx,
    dy,
    size = SPARKLE_SIZE,
    lifetime = SPARKLE_LIFETIME_MS,
  }: SparkleOptions,
) {
  const particle = document.createElement("div");
  particle.style.position = "fixed";
  particle.style.left = `${x}px`;
  particle.style.top = `${y}px`;
  particle.style.width = `${size}px`;
  particle.style.height = `${size}px`;
  particle.style.background = randomSparkleColor();
  particle.style.pointerEvents = "none";
  particle.style.setProperty("--dx", `${dx}px`);
  particle.style.setProperty("--dy", `${dy}px`);
  particle.style.animation = `boot-cursor-sparkle ${lifetime}ms steps(6, end) forwards`;

  const remove = () => particle.remove();
  particle.addEventListener("animationend", remove);
  window.setTimeout(remove, lifetime + 200);
  layer.appendChild(particle);
}

/** The drift of one pixel off the pointer: sideways a little, mostly upward. */
export const trailDrift = () => ({
  dx: (Math.random() - 0.5) * 26,
  dy: -10 - Math.random() * 18,
});

let sharedLayer: HTMLElement | null = null;

/**
 * One click-through layer on the page itself, made on first use, for things
 * that emit pixels from inside the page's own elements. It lives on <body> so
 * a transformed ancestor can't change where "fixed" is measured from.
 */
export function getSharedSparkleLayer(): HTMLElement {
  if (sharedLayer?.isConnected) return sharedLayer;
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText =
    "position:fixed;inset:0;pointer-events:none;z-index:3;overflow:hidden";
  const style = document.createElement("style");
  style.textContent = SPARKLE_KEYFRAMES;
  layer.appendChild(style);
  document.body.appendChild(layer);
  sharedLayer = layer;
  return layer;
}
