import { proseFont } from "./proseFont";

// The font every chip is set in. Apply it as the element's className.
export const retroChipClassName = proseFont.className;

// Eight chips (seven categories plus Company) overflow one line at the Projects
// list's widest layout with the standard 10px side padding, so its row trims
// 2px a side. The chips on a project's post match, so they're the same size.
export const PROJECTS_CHIP_PADDING_X = 2;

/**
 * The look of a filter chip, shared so the filters on the list pages and the
 * category chips on a post page can't drift apart: the same size, 2px border,
 * blocky corners and section-colored hover.
 *
 * `active` is the picked filter's look. `hover: false` is for a chip that
 * isn't a category (like a post's date), so it matches the others in shape
 * and size without reacting to the pointer.
 */
export const retroChipProps = (
  color: string,
  { active = false, paddingX = 2.5, hover = true } = {},
) => ({
  fontSize: "12px",
  letterSpacing: "0.02em",
  lineHeight: "1.3",
  paddingX,
  paddingY: 1,
  color: active ? "brand.text" : "brand.textMuted",
  bg: active ? `${color}18` : "brand.surface",
  border: "2px solid",
  borderColor: active ? `${color}55` : "brand.border",
  borderRadius: "10px",
  transition: "0.12s ease all",
  ...(hover && {
    _hover: {
      borderColor: `${color}55`,
      color: "brand.text",
      bg: `${color}18`,
    },
  }),
});
