"use client";

import { Box, Image, Text, type BoxProps } from "@chakra-ui/react";

// How far an avatar sits below the top of the text beside it. Letters start a
// few pixels below the top of their line, so this puts the first line's visible
// top almost level with the avatar's top edge.
export const AVATAR_TEXT_OFFSET = "3px";

interface ProjectAvatarProps {
  icon?: string;
  emoji?: string;
  iconBg: string;
  iconSize?: string;
  // Square size in px. 32 is the showcase size; smaller sizes scale the
  // border, corners and artwork to match.
  size?: number;
  // Shown as a native tooltip on hover. Screen readers skip the avatar, so
  // pair it with real text wherever the name matters.
  label?: string;
  // Gives the image a spoken name and keeps the avatar visible to screen
  // readers. Leave it out when the company is already written next to it.
  alt?: string;
  // Space above the avatar, for rows that top-align it with their text.
  mt?: BoxProps["mt"];
}

/**
 * The small square avatar used on the Projects page: an image or emoji on a
 * colored tile. The showcase, the case study list, the company filter and
 * the About experience rows all render it so they look like one family.
 */
export const ProjectAvatar: React.FC<ProjectAvatarProps> = ({
  icon,
  emoji,
  iconBg,
  iconSize,
  size = 32,
  label,
  alt,
  mt,
}) => {
  const scale = size / 32;
  const art = `${Math.round((iconSize ? parseInt(iconSize, 10) : 18) * scale)}px`;
  return (
    <Box
      width={`${size}px`}
      height={`${size}px`}
      minWidth={`${size}px`}
      mt={mt}
      borderRadius={size >= 32 ? "6px" : "4px"}
      border={size >= 32 ? "2px solid" : "1px solid"}
      borderColor="brand.border"
      bg={iconBg}
      display="flex"
      alignItems="center"
      justifyContent="center"
      overflow="hidden"
      aria-hidden={alt ? undefined : "true"}
      title={label}
    >
      {emoji ? (
        <Text as="span" fontSize={`${Math.round(15 * scale)}px`} lineHeight="1">
          {emoji}
        </Text>
      ) : (
        <Image
          src={icon}
          alt={alt ?? ""}
          boxSize={art}
          objectFit="contain"
          borderRadius={size >= 32 ? "3px" : "2px"}
        />
      )}
    </Box>
  );
};
