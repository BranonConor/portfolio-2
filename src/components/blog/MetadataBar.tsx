"use client";

import { Box, Flex } from "@chakra-ui/react";
import { usePathname } from "next/navigation";
import { CARTRIDGES } from "@/lib/cartridges";
import {
  PROJECTS_CHIP_PADDING_X,
  retroChipClassName,
  retroChipProps,
} from "../retroChip";

interface IMetadataBarProps {
  date: string;
  // One chip per category, in the order given.
  category: string | string[];
}

// Each section's list filters glow in that section's cartridge color, so the
// chips on its posts do too. Anything unmatched falls back to Projects' purple.
const FALLBACK_ACCENT = "#da70d6";

const chipLayout = {
  display: "inline-flex",
  alignItems: "center",
  flex: "none",
  whiteSpace: "nowrap",
} as const;

const MetadataBar: React.FC<IMetadataBarProps> = ({ date, category }) => {
  const pathname = usePathname();
  const accent =
    CARTRIDGES.find((cartridge) => pathname.startsWith(cartridge.href))?.color ??
    FALLBACK_ACCENT;
  const categories = Array.isArray(category) ? category : [category];
  // Projects' filters are trimmed to fit one row, and its post chips follow.
  const paddingX = pathname.startsWith("/projects")
    ? PROJECTS_CHIP_PADDING_X
    : undefined;

  return (
    <Flex
      alignItems="center"
      justifyContent="flex-start"
      flexDirection="row"
      flexWrap="wrap"
      py={4}
      width="100%"
      mt={3}
      mb={[2, 3, 4]}
      columnGap={2}
      rowGap={2}
    >
      {/* The date matches the chips in size and shape but isn't a category,
          so it doesn't react to the pointer. */}
      <Box
        as="span"
        className={retroChipClassName}
        {...chipLayout}
        {...retroChipProps(accent, { paddingX, hover: false })}
      >
        {date}
      </Box>
      {categories.map((name) => (
        <Box
          key={name}
          as="span"
          className={retroChipClassName}
          {...chipLayout}
          {...retroChipProps(accent, { paddingX })}
        >
          {name}
        </Box>
      ))}
    </Flex>
  );
};
export default MetadataBar;
