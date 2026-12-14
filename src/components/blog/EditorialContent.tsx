"use client";

import { Box } from "@chakra-ui/react";
import type { CSSProperties, ReactNode } from "react";
import styles from "./EditorialContent.module.css";

type EditorialContentProps = {
  accentColor: string;
  children: ReactNode;
};

type EditorialProperties = CSSProperties & {
  "--editorial-accent": string;
};

export default function EditorialContent({
  accentColor,
  children,
}: EditorialContentProps) {
  return (
    <Box
      className={styles.editorial}
      style={{ "--editorial-accent": accentColor } as EditorialProperties}
      bg="brand.surface"
      border="2px solid"
      borderColor="brand.border"
      borderRadius="10px"
      overflow="hidden"
      width="100%"
      pb={[6, 8, 10]}
      sx={{
        "code:not(pre > code)": {
          color: accentColor,
          bg: `${accentColor}15`,
          padding: "1px 4px",
          borderRadius: "6px",
          fontSize: "14px",
          fontWeight: "bold",
        },
        "pre[class*='language-']": {
          borderRadius: "10px",
        },
      }}
    >
      {children}
    </Box>
  );
}
