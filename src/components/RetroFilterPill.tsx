"use client";

import { Box } from "@chakra-ui/react";
import { retroChipClassName, retroChipProps } from "./retroChip";

interface RetroFilterPillProps {
  label: string;
  active: boolean;
  color: string;
  onClick: () => void;
  // Horizontal padding in Chakra spacing units, for a row that needs to
  // squeeze in. Leave it out to keep the standard chip size.
  paddingX?: number;
}

/**
 * A small filter chip — used for the category filter rows on the list
 * pages (projects/engagements/in-the-wild). Chunky 2px border + blocky
 * corners to match the rest of the retro/GBA restyle instead of a soft
 * rounded SaaS pill. Uses the site's IBM Plex Mono UI font (see
 * proseFont.ts) — pixel font read too cramped/illegible at chip sizes.
 * The look lives in retroChip.ts, which a post's category chips share.
 */
export const RetroFilterPill: React.FC<RetroFilterPillProps> = ({
  label,
  active,
  color,
  onClick,
  paddingX = 2.5,
}) => (
  <Box
    as="button"
    type="button"
    onClick={onClick}
    className={retroChipClassName}
    cursor="pointer"
    {...retroChipProps(color, { active, paddingX })}
  >
    {label}
  </Box>
);
