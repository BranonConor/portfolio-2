"use client";

import { extendTheme } from "@chakra-ui/react";
import { buttonTheme } from "./componentOverrides/button";
import { ARTWORK_SELECTOR } from "@/lib/artworkDrag";

const colors = {
  white: "#fafafa",
  black: "#000000",
  brand: {
    pink: "#f472b6",
    gradient: "linear-gradient(135deg, #60a5fa, #a78bfa)",
    // Legacy aliases for MDX/post compatibility
    grey: "#4D5C6B",
    lightGrey: "#70808E",
    darkBg: "#141414",
    lightBg: "#DCE4EA",
    blue: "#60a5fa",
    darkPink: "#f472b6",
  },
};

const config = {
  initialColorMode: "system" as const,
  useSystemColorMode: false,
};

// Dark mode is a neutral, near-black grey like an unlit handheld screen. Every
// dark value is a true grey (equal red, green and blue) so no surface leans blue.
const semanticTokens = {
  colors: {
    "brand.bg": { default: "#EEE6D3", _dark: "#141414" },
    "brand.surface": { default: "#F7F2E4", _dark: "#1D1D1D" },
    "brand.surfaceHover": { default: "#EFE6D0", _dark: "#282828" },
    "brand.border": {
      default: "rgba(51, 44, 28, 0.14)",
      _dark: "rgba(232, 232, 232, 0.16)",
    },
    "brand.borderHover": {
      default: "rgba(51, 44, 28, 0.28)",
      _dark: "rgba(232, 232, 232, 0.30)",
    },
    "brand.text": { default: "#332C1C", _dark: "#E8E8E8" },
    "brand.textMuted": { default: "#655C42", _dark: "#A8A8A8" },
    "brand.controlBg": {
      default: "rgba(255, 251, 241, 0.42)",
      _dark: "rgba(232, 232, 232, 0.06)",
    },
    "brand.controlHover": {
      default: "rgba(255, 251, 241, 0.72)",
      _dark: "rgba(232, 232, 232, 0.11)",
    },
    "brand.inputBg": { default: "#FBF7EC", _dark: "#191919" },
    "brand.codeSurface": { default: "#241E2B", _dark: "#0E0E0E" },
    "brand.accent": { default: "#2563EB", _dark: "#8CC4FF" },
    "brand.accentMuted": { default: "#1D4ED8", _dark: "#60A5FA" },
  },
};

// Reusable text style tokens for list items
const textStyles = {
  listTitle: {
    fontSize: "13px",
    fontWeight: "400",
    color: "brand.text",
    lineHeight: "1.5",
  },
  listMeta: {
    fontSize: "11px",
    color: "brand.textMuted",
  },
};

const styles = {
  global: {
    ":root": {
      "--sparkle-desktop": "none",
      "--sparkle-mobile": "block",
      "--app-paper-highlight": "rgba(255, 251, 241, 0.95)",
      "--app-paper-mid": "rgba(233, 222, 198, 0.55)",
      "--app-paper-edge": "rgba(196, 180, 148, 0.42)",
      "@media (min-width: 48em)": {
        "--sparkle-desktop": "block",
        "--sparkle-mobile": "none",
      },
    },
    '[data-theme="dark"]': {
      colorScheme: "dark",
      "--app-paper-highlight": "rgba(48, 48, 48, 0.92)",
      "--app-paper-mid": "rgba(26, 26, 26, 0.74)",
      "--app-paper-edge": "rgba(8, 8, 8, 0.82)",
    },
    body: {
      bg: "brand.bg",
      color: "brand.text",
      transition: "background-color 0.18s ease, color 0.18s ease",
      "@media (prefers-reduced-motion: reduce)": {
        transition: "none",
      },
    },
    "::selection": {
      bg: "brand.accent",
      color: "#0E0E0E",
    },
    // Images, and links that hold artwork, can't be picked up and dragged
    // around (Chrome and Safari; PreventArtworkDrag covers Firefox). Text-only
    // links stay draggable, and draggable="true" opts back in.
    [`img:not([draggable="true"]), a:not([draggable="true"]):has(${ARTWORK_SELECTOR})`]: {
      WebkitUserDrag: "none",
    },
  },
};

const components = {
  Button: buttonTheme,
};

export const theme = extendTheme({
  colors,
  semanticTokens,
  config,
  styles,
  components,
  textStyles,
});
