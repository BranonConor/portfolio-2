"use client";

import { Box, Text } from "@chakra-ui/react";
import NextImage from "next/image";
import MediaFrame from "./MediaFrame";

type Shot = {
  src: string;
  alt: string;
};

type Highlight = {
  // Center of the ring, as a percentage of the image's width and height.
  x: number;
  y: number;
  // Ring diameter as a percentage of the image's width.
  size: number;
};

interface BeforeAfterProps {
  before: Shot;
  after: Shot;
  // Names the example in the frame header.
  title: string;
  // Both screenshots share one size so the two panels line up.
  width: number;
  height: number;
  // Widest a panel gets, in CSS pixels. Match it to the screenshot's own
  // CSS size so text stays as crisp and readable as it was captured.
  panelWidth?: number;
  caption?: string;
  beforeLabel?: string;
  afterLabel?: string;
  // Optional ring drawn over both panels to point at a small detail.
  highlight?: Highlight;
  // For tight close-ups: keeps the panels side by side on every screen
  // instead of stacking them.
  compact?: boolean;
}

const Panel = ({
  shot,
  label,
  width,
  height,
  panelWidth,
  highlight,
}: {
  shot: Shot;
  label: string;
  width: number;
  height: number;
  panelWidth: number;
  highlight?: Highlight;
}) => (
  <Box minWidth={0}>
    <Text
      as="span"
      display="inline-block"
      fontSize="11px"
      fontWeight={500}
      letterSpacing="0.04em"
      textTransform="uppercase"
      color="brand.textMuted"
      mb={2}
    >
      {label}
    </Text>
    <Box
      position="relative"
      borderRadius="8px"
      overflow="hidden"
      border="1px solid"
      borderColor="brand.border"
      bg="#ffffff"
    >
      <NextImage
        src={shot.src}
        alt={shot.alt}
        width={width}
        height={height}
        sizes={`(max-width: 768px) calc(100vw - 96px), ${panelWidth}px`}
        style={{ display: "block", width: "100%", height: "auto" }}
      />
      {highlight && (
        <Box
          aria-hidden="true"
          position="absolute"
          left={`${highlight.x}%`}
          top={`${highlight.y}%`}
          width={`${highlight.size}%`}
          sx={{ aspectRatio: "1 / 1" }}
          transform="translate(-50%, -50%)"
          borderRadius="50%"
          border="2px solid #da70d6"
          pointerEvents="none"
        />
      )}
    </Box>
  </Box>
);

/**
 * Two screenshots of the same scene inside the shared media frame, side by
 * side on wide screens and stacked on narrow ones. Each panel carries a
 * visible text label so the comparison never depends on color or position
 * alone.
 */
const BeforeAfter: React.FC<BeforeAfterProps> = ({
  before,
  after,
  title,
  width,
  height,
  panelWidth = 356,
  caption,
  beforeLabel = "Before",
  afterLabel = "After",
  highlight,
  compact = false,
}) => {
  const column = `minmax(0, ${panelWidth}px)`;
  return (
    <MediaFrame title={title} kind="Compare" caption={caption}>
      <Box
        display="grid"
        gridTemplateColumns={
          compact
            ? `repeat(2, ${column})`
            : { base: column, md: `repeat(2, ${column})` }
        }
        justifyContent="center"
        gap={[4, 4, 6]}
      >
        <Panel
          shot={before}
          label={beforeLabel}
          width={width}
          height={height}
          panelWidth={panelWidth}
          highlight={highlight}
        />
        <Panel
          shot={after}
          label={afterLabel}
          width={width}
          height={height}
          panelWidth={panelWidth}
          highlight={highlight}
        />
      </Box>
    </MediaFrame>
  );
};

export default BeforeAfter;
