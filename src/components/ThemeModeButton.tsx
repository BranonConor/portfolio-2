"use client";

import { MoonIcon, SunIcon } from "@chakra-ui/icons";
import { Box, useColorMode } from "@chakra-ui/react";

type ThemeModeButtonProps = {
  accentColor: string;
};

export function ThemeModeButton({ accentColor }: ThemeModeButtonProps) {
  const { colorMode, toggleColorMode } = useColorMode();
  const isDark = colorMode === "dark";
  const targetMode = isDark ? "light" : "dark";

  return (
    <Box
      as="button"
      type="button"
      onClick={toggleColorMode}
      aria-pressed={isDark}
      aria-label={`Switch to ${targetMode} mode`}
      title={`Switch to ${targetMode} mode`}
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
      {isDark ? <SunIcon boxSize="11px" /> : <MoonIcon boxSize="11px" />}
    </Box>
  );
}
