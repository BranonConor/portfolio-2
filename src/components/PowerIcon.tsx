"use client";

interface PowerIconProps {
  size?: number;
}

/**
 * A standard power glyph (open ring with a bar) drawn like the speaker glyph
 * on the sound button, so the two sit together as one icon family.
 */
export const PowerIcon: React.FC<PowerIconProps> = ({ size = 12 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.4}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12 3v8" />
    <path d="M6.3 6.6a8 8 0 1 0 11.4 0" />
  </svg>
);
