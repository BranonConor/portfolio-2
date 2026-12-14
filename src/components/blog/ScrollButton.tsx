"use client";

import { TriangleDownIcon, TriangleUpIcon } from "@chakra-ui/icons";
import { Flex } from "@chakra-ui/react";
import { motion } from "framer-motion";
import React from "react";
import { HardwareControlButton } from "@/components/HardwareControlButton";

interface ScrollButtonProps {
  isEndOfPage: boolean;
  scrollDirection: "up" | "down";
  bottomPosition: number;
  scrollPosition: number;
  /** Post-page accent color, so this matches the shell controls' per-section
   * tinted border/background instead of a generic neutral circle. */
  accentColor: string;
}

const ScrollButton: React.FC<ScrollButtonProps> = ({
  scrollDirection = "up",
  bottomPosition,
  scrollPosition,
  isEndOfPage,
  accentColor,
}) => {
  const upIcon = <TriangleUpIcon boxSize="11px" />;
  const downIcon = <TriangleDownIcon boxSize="11px" />;

  const bothVisible = scrollPosition > 128 && !isEndOfPage;
  // The 40px target remains comfortably accessible while the centered 28px
  // face creates a 12px gap. Mobile uses 34px targets and 26px faces for 8px.
  const yPosition = scrollDirection === "down" && bothVisible ? "52px" : "12px";
  const mobileYPosition =
    scrollDirection === "down" && bothVisible ? "46px" : "12px";

  return (
    <Flex
      as={motion.div}
      position="fixed"
      right="12px"
      top={yPosition}
      zIndex={101}
      transition="0.25s ease top, 0.15s ease border-color, 0.15s ease background-color"
      width="40px"
      height="40px"
      sx={{
        "@media (max-width: 420px)": {
          top: mobileYPosition,
          width: "34px",
          height: "34px",
        },
      }}
      alignItems="center"
      justifyContent="center"
      boxSizing="border-box"
      initial={{ scale: 1.4, opacity: 0 }}
      animate={{
        scale: 1,
        opacity: 1,
        transition: { duration: 0.3, type: "spring" },
      }}
      exit={{
        scale: 1.4,
        opacity: 0,
        transition: { duration: 0.3, type: "spring" },
      }}
    >
      <HardwareControlButton
        type="button"
        accentColor={accentColor}
        aria-label={scrollDirection === "up" ? "Scroll to top" : "Scroll to bottom"}
        onClick={() => {
          if (typeof global?.window !== "undefined") {
            return scrollDirection === "up"
              ? global?.window.scrollTo({ top: 0 })
              : global?.window.scrollTo({ top: bottomPosition });
          }
        }}
      >
        {scrollDirection === "up" ? upIcon : downIcon}
      </HardwareControlButton>
    </Flex>
  );
};

export default ScrollButton;
