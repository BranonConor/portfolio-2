/**
 * The dithered ASCII "expressions" from the HappyMachines lab site's hero,
 * ported from its Hero.tsx without changing the geometry: same generators, same
 * seeds, same coordinates (the face's 100x100 view box) and same glyph picking.
 * In the hero they appear around the face's eyes. Here they are cropped into
 * the corners of a card, so only the clusters used there are kept.
 */

// [cx, cy, radius, opacity]
type DitherDot = [number, number, number, number];

export type DitherKind = "annotation" | "tear" | "joy";

const noise = (index: number, seed: number) => {
  const value = Math.sin((index + 1) * 12.9898 + seed * 78.233) * 43758.5453;
  return value - Math.floor(value);
};

const createDitherBrow = ({
  centerX,
  baselineY,
  width,
  arch,
  slope,
  seed,
}: {
  centerX: number;
  baselineY: number;
  width: number;
  arch: number;
  slope: number;
  seed: number;
}): DitherDot[] => {
  const dots: DitherDot[] = [];
  const columns = Math.floor(width / 0.68);

  for (let column = 0; column <= columns; column += 1) {
    const normalizedX = (column / columns) * 2 - 1;
    const x = centerX + (normalizedX * width) / 2;
    const curveY = baselineY - arch * (1 - normalizedX ** 2) + slope * normalizedX;

    for (let row = -3; row <= 3; row += 1) {
      const index = column * 7 + row + 3;
      const density = 0.88 - Math.abs(row) * 0.09 - Math.abs(normalizedX) * 0.08;
      if (noise(index, seed) > density) continue;

      dots.push([
        x + (noise(index, seed + 3) - 0.5) * 0.2,
        curveY + row * 0.48 + (noise(index, seed + 7) - 0.5) * 0.16,
        0.11 + noise(index, seed + 11) * 0.11,
        0.52 + (1 - Math.abs(row) / 4) * 0.48,
      ]);
    }
  }

  return dots;
};

const createDitherTrail = (
  startX: number,
  startY: number,
  seed: number,
): DitherDot[] => {
  const dots: DitherDot[] = [];

  for (let row = 0; row < 24; row += 1) {
    const progress = row / 23;
    const count = progress < 0.35 ? 5 : progress < 0.7 ? 4 : 2;
    for (let column = 0; column < count; column += 1) {
      const index = row * 4 + column;
      const density = 0.98 - progress * 0.55;
      if (noise(index, seed) > density) continue;

      const spread = 1.15 - progress * 0.45;
      dots.push([
        startX +
          (column - (count - 1) / 2) * 0.46 * spread +
          (noise(index, seed + 5) - 0.5) * 0.24,
        startY + row * 0.5 + (noise(index, seed + 9) - 0.5) * 0.18,
        0.1 + (1 - progress) * 0.11 + noise(index, seed + 13) * 0.05,
        0.42 + (1 - progress) * 0.58,
      ]);
    }
  }

  return dots;
};

const createJoySparkles = (
  centerX: number,
  centerY: number,
  seed: number,
): DitherDot[] => {
  const dots: DitherDot[] = [];

  for (let ray = 0; ray < 8; ray += 1) {
    const angle = (ray / 8) * Math.PI * 2;
    for (let step = 0; step < 4; step += 1) {
      const index = ray * 4 + step;
      const radius = 7.5 + step * 1.45 + noise(index, seed) * 0.9;
      dots.push([
        centerX + Math.cos(angle) * radius,
        centerY + Math.sin(angle) * radius,
        0.13 + noise(index, seed + 3) * 0.09,
        0.45 + (1 - step / 4) * 0.55,
      ]);
    }
  }

  return dots;
};

/**
 * The four clusters used in the card's corners, built with the hero's own
 * arguments. `seed` is the hero's seed for the cluster, which also picks its
 * glyphs.
 */
export const heroClusters = {
  starCuriousBrow: {
    seed: 43,
    dots: createDitherBrow({
      centerX: 127.75,
      baselineY: 78.4,
      width: 20,
      arch: 2.2,
      slope: 0.8,
      seed: 43,
    }),
  },
  greaterSurpriseBrow: {
    seed: 13,
    dots: createDitherBrow({
      centerX: 70,
      baselineY: 81.2,
      width: 19,
      arch: 4.3,
      slope: 0,
      seed: 13,
    }),
  },
  starTear: {
    seed: 73,
    dots: createDitherTrail(128.9, 105.7, 73),
  },
  greaterJoy: {
    seed: 83,
    dots: createJoySparkles(70, 95.5, 83),
  },
};

// The generators lean on Math.sin and Math.cos, whose last digits can differ
// between the server's runtime and the browser's. Rounding the positions that
// end up in the markup keeps the server and client output identical.
const toThreeDecimals = (value: number) => Math.round(value * 1000) / 1000;

const asciiDense = ["#", "*", "0", "1", "+"];
const asciiMid = ["+", "=", ":", "*", "_"];
const asciiEdge = [".", ":", "/", "\\", ">", "<"];

const getAsciiGlyph = (opacity: number, index: number, seed: number) => {
  const palette =
    opacity > 0.82 ? asciiDense : opacity > 0.62 ? asciiMid : asciiEdge;
  return palette[Math.floor(noise(index, seed) * palette.length)];
};

export interface AsciiBatch {
  x: number[];
  y: number[];
  glyphs: string;
  // Base opacity of the batch: faint edge, middle or dense.
  opacity: number;
  // Which third of a tear trail the batch belongs to, so the thirds can
  // animate at different offsets. null for everything else.
  phase: number | null;
}

/**
 * Groups dots into text batches the way the hero does: one <text> per
 * opacity step (and per tear phase), with an x and y for every glyph.
 */
export const buildAsciiBatches = (
  dots: DitherDot[],
  seed: number,
  kind: DitherKind = "annotation",
): AsciiBatch[] => {
  const minimumY = Math.min(...dots.map(([, y]) => y));
  const maximumY = Math.max(...dots.map(([, y]) => y));
  const span = Math.max(maximumY - minimumY, 1);
  const batches = new Map<string, AsciiBatch>();

  dots.forEach(([cx, cy, , opacity], index) => {
    const opacityStep = opacity > 0.82 ? 2 : opacity > 0.62 ? 1 : 0;
    const phase =
      kind === "tear"
        ? Math.min(2, Math.floor(((cy - minimumY) / span) * 3))
        : null;
    const key = `${opacityStep}-${phase ?? "none"}`;
    const batch = batches.get(key) ?? {
      x: [],
      y: [],
      glyphs: "",
      opacity: [0.48, 0.7, 0.92][opacityStep],
      phase,
    };

    batch.x.push(toThreeDecimals(cx));
    batch.y.push(toThreeDecimals(cy));
    batch.glyphs += getAsciiGlyph(opacity, index, seed);
    batches.set(key, batch);
  });

  return Array.from(batches.values());
};
