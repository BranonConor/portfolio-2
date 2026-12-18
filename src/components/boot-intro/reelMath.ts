/**
 * The maths behind the looping cartridge reel, kept apart from the component
 * so it can be checked on its own.
 *
 * The reel has one node per cartridge. A position is a real number of items
 * (0 puts the first cartridge in the middle, 1.5 puts the second and third
 * half way), and it can run on forever in either direction: every cartridge
 * is always drawn at its shortest distance from the middle, so the same ones
 * keep coming by in the same order.
 */

/** Wraps a distance, in items, into [-count / 2, count / 2] so the reel loops. */
export const wrapDistance = (distance: number, count: number): number =>
  distance - count * Math.round(distance / count);

/** The cartridge nearest the middle at any position, even a negative one. */
export const nearestIndex = (position: number, count: number): number =>
  ((Math.round(position) % count) + count) % count;

/** Whole steps from index `from` to index `to`, the short way round the loop. */
export const shortestStep = (from: number, to: number, count: number): number =>
  wrapDistance(to - from, count);

/**
 * Phones and tablets get a horizontal row, wider screens a vertical column.
 * The same width is used by the stylesheet (CartridgeReel.module.css) and by
 * the home screen's layout code.
 */
export const CAROUSEL_QUERY = "(max-width: 1024px)";

// Height of the moving area in the horizontal layout, and the space around it
// (caption, hint, gaps and bottom padding). The stylesheet mirrors the track
// height; the console is fitted into whatever is left above the dock.
export const REEL_CHROME_PX = 52;
export const horizontalTrackHeight = (viewportHeight: number): number =>
  Math.min(190, Math.max(140, viewportHeight * 0.24));

// On phones and tablets the console shrinks a tad, and more if it has to, so
// it never runs into the reel below it.
const CONSOLE_SCALE = 0.9;
const TOP_CONTROLS_PX = 56;
const CONSOLE_GAP_PX = 8;

export const fitConsoleAboveReel = (
  viewportHeight: number,
  consoleHeight: number,
): { scale: number; y: number } => {
  const dock = horizontalTrackHeight(viewportHeight) + REEL_CHROME_PX;
  const free = Math.max(
    120,
    viewportHeight - dock - TOP_CONTROLS_PX - CONSOLE_GAP_PX,
  );
  return {
    scale: Math.min(CONSOLE_SCALE, free / consoleHeight),
    // Centers the console in the free space, as an offset from the screen's middle.
    y: TOP_CONTROLS_PX + free / 2 - viewportHeight / 2,
  };
};

// --- Organic tilt ------------------------------------------------------------

export interface Tilt {
  x: number;
  y: number;
  z: number;
}

export const NO_TILT: Tilt = { x: 0, y: 0, z: 0 };

// The most each kind of lean can reach, in degrees. The art is small, so it
// takes a few degrees more than a big object would to read as a tilt at all.
const TILT_LIMIT: Tilt = { x: 12, y: 15.6, z: 6 };
export const TILT_PERSPECTIVE_PX = 320;

// A stable pseudo-random number in [0, 1) for a cartridge and a slot, so each
// cartridge keeps its own character from one load to the next.
const seeded = (index: number, slot: number): number => {
  const value = Math.sin(index * 127.1 + slot * 311.7) * 43758.5453;
  return value - Math.floor(value);
};

/**
 * How a cartridge leans as it floats by, from its signed distance from the
 * middle in items. It is a smooth function of that distance alone (two sines
 * of different lengths per axis, with numbers that are different for every
 * cartridge), so it looks varied and organic, yet there is nothing to reseed
 * and nothing that remembers which way the reel was going: scrolling back
 * retraces exactly the same lean. It eases to zero at the middle, so the
 * cartridge in the middle sits upright and nothing wobbles while the reel is
 * still. Far out, where cartridges have faded away, the value is never seen.
 */
export const tiltFor = (index: number, distance: number): Tilt => {
  const reach = Math.min(1, Math.abs(distance) / 0.85);
  const ease = reach * reach * (3 - 2 * reach);

  const lean = (slot: number, limit: number): number => {
    const slow = 0.55 + 0.45 * seeded(index, slot);
    const fast = 0.5 + 0.5 * seeded(index, slot + 4);
    const length = 1.1 + 1.2 * seeded(index, slot + 1);
    const wave =
      slow * Math.sin(length * distance + Math.PI * 2 * seeded(index, slot + 2)) +
      0.35 *
        fast *
        Math.sin(length * 1.7 * distance + Math.PI * 2 * seeded(index, slot + 3));
    // The two waves can add up to at most 1.35.
    return (ease * limit * wave) / 1.35;
  };

  return {
    x: lean(10, TILT_LIMIT.x),
    y: lean(20, TILT_LIMIT.y),
    z: lean(30, TILT_LIMIT.z),
  };
};

// --- Pointer lean ------------------------------------------------------------

// How far the art leans toward the pointer at the very edge of the screen, in
// degrees, and how long it takes to follow. It's the console's own response
// (PowerOnScene: 3.5 and 4.5 degrees, eased at 6% a frame) with the same
// signs. The art is a fraction of the console's size, so it takes more
// degrees to show up at all, yet its edges still only move a pixel or two,
// less than the console's do.
export const POINTER_TILT = { x: 6, y: 9 };
export const POINTER_FOLLOW_SECONDS = 0.28;

/**
 * An organic tilt plus a lean toward the pointer, as one pose in degrees.
 * `pointerX` and `pointerY` run from -1 to 1 across the screen, as the
 * console reads them, and lean the same way it does (toward the pointer).
 */
export const withPointer = (
  tilt: Tilt,
  pointerX: number,
  pointerY: number,
): Tilt => ({
  x: tilt.x - pointerY * POINTER_TILT.x,
  y: tilt.y + pointerX * POINTER_TILT.y,
  z: tilt.z,
});

/** The CSS transform that draws a pose. */
export const tiltTransform = (tilt: Tilt): string =>
  `perspective(${TILT_PERSPECTIVE_PX}px) ` +
  `rotateX(${tilt.x.toFixed(2)}deg) ` +
  `rotateY(${tilt.y.toFixed(2)}deg) ` +
  `rotateZ(${tilt.z.toFixed(2)}deg)`;

/** The art's transform: its organic tilt, plus a lean toward the pointer. */
export const artTransform = (
  tilt: Tilt,
  pointerX: number,
  pointerY: number,
): string => tiltTransform(withPointer(tilt, pointerX, pointerY));
