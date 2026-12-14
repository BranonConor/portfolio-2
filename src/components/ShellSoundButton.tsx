"use client";

import { Box } from "@chakra-ui/react";
import { SoundMuteIcon } from "./boot-intro/SoundMuteIcon";

type ShellSoundButtonProps = {
  accentColor: string;
  muted: boolean;
  onToggle: () => void;
};

export function ShellSoundButton({
  accentColor,
  muted,
  onToggle,
}: ShellSoundButtonProps) {
  return (
    <Box
      as="button"
      type="button"
      onClick={onToggle}
      aria-pressed={muted}
      aria-label={muted ? "Unmute sound effects" : "Mute sound effects"}
      display="flex"
      alignItems="center"
      justifyContent="center"
      width="30px"
      height="30px"
      flexShrink={0}
      color="brand.text"
      bg={`${accentColor}20`}
      backdropFilter="blur(10px) saturate(130%)"
      sx={{
        WebkitBackdropFilter: "blur(10px) saturate(130%)",
        "@media (prefers-reduced-motion: reduce)": { transition: "none" },
      }}
      border="2px solid"
      borderColor={`${accentColor}50`}
      borderRadius="10px"
      cursor="pointer"
      _hover={{ borderColor: accentColor, bg: `${accentColor}2b` }}
      _focusVisible={{
        outline: "2px solid",
        outlineColor: accentColor,
        outlineOffset: "2px",
      }}
      transition="0.15s ease all"
    >
      <SoundMuteIcon muted={muted} size={12} />
    </Box>
  );
}
