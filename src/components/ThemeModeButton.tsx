"use client";

import { MoonIcon, SunIcon } from "@chakra-ui/icons";
import { useColorMode } from "@chakra-ui/react";
import { HardwareControlButton } from "./HardwareControlButton";

type ThemeModeButtonProps = {
  accentColor: string;
};

export function ThemeModeButton({ accentColor }: ThemeModeButtonProps) {
  const { colorMode, toggleColorMode } = useColorMode();
  const isDark = colorMode === "dark";
  const targetMode = isDark ? "light" : "dark";

  return (
    <HardwareControlButton
      type="button"
      accentColor={accentColor}
      active={isDark}
      showStatusIndicator={false}
      onClick={toggleColorMode}
      aria-pressed={isDark}
      aria-label={`Switch to ${targetMode} mode`}
      title={`Switch to ${targetMode} mode`}
    >
      {isDark ? <SunIcon boxSize="12px" /> : <MoonIcon boxSize="12px" />}
    </HardwareControlButton>
  );
}
