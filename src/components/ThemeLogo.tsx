"use client";

import { Box } from "@chakra-ui/react";
import { SITE_NAME } from "@/lib/siteIdentity";

export function ThemeLogo() {
  return (
    <Box
      role="img"
      aria-label={SITE_NAME}
      position="relative"
      width={["117px", "134px"]}
      height={["14px", "16px"]}
      flex="none"
    >
      <Box
        as="img"
        src="/logo-mark-color.svg"
        alt=""
        position="absolute"
        inset={0}
        width="100%"
        height="100%"
        display="block"
        sx={{ '[data-theme="dark"] &': { display: "none" } }}
      />
      <Box
        as="img"
        src="/logo-mark-color-dark.svg"
        alt=""
        position="absolute"
        inset={0}
        width="100%"
        height="100%"
        display="none"
        sx={{ '[data-theme="dark"] &': { display: "block" } }}
      />
    </Box>
  );
}
