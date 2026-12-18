"use client";

import { ExternalLinkIcon } from "@chakra-ui/icons";
import { Box, Flex, Link as ChakraLink, Text } from "@chakra-ui/react";
import Link from "next/link";
import { HoverArrow, HOVER_ARROW_SHIFT } from "@/components/HoverArrow";
import { AVATAR_TEXT_OFFSET } from "@/components/ProjectAvatar";

interface TopLevelListItemProps {
  // Can carry visually hidden text, e.g. a company the avatar stands for.
  title: React.ReactNode;
  href: string;
  accent: string;
  meta?: string;
  description?: string;
  leading?: React.ReactNode;
  // Square size in px for the leading slot. Set it for avatar-sized leading
  // content: the slot shrinks to fit. On phones the row then takes on the
  // Showcase items' spacing, with the avatar at the top and the text wrapping
  // out to the row's edge, as in the About experience rows. On wider screens
  // the text centers against the avatar.
  leadingSize?: number;
  external?: boolean;
  reserveExternalIconSpace?: boolean;
  badges?: React.ReactNode;
}

export const TopLevelListItem = ({
  title,
  href,
  accent,
  meta,
  description,
  leading,
  leadingSize,
  external = false,
  reserveExternalIconSpace = false,
  badges,
}: TopLevelListItemProps) => {
  // On phones, avatar rows (the Projects case studies) take on the Showcase
  // items' spacing so the two lists line up, with the avatar at the top and the
  // text free to wrap out to the row's edge, like the About experience rows.
  // Desktop keeps the roomier row with the text centered on the avatar.
  const hasAvatar = Boolean(leading && leadingSize);

  return (
    <ChakraLink
      {...(external
        ? {
            href,
            isExternal: true,
            target: "_blank",
            rel: "noopener noreferrer",
          }
        : { as: Link, href })}
      role="group"
      display="flex"
      flexDirection="row"
      justifyContent="space-between"
      alignItems="flex-start"
      gap={2}
      position="relative"
      paddingY={hasAvatar ? [2.5, 2.5, 3] : 3}
      paddingX={3}
      borderRadius="10px"
      border="2px solid transparent"
      _after={{
        content: '""',
        position: "absolute",
        top: 0,
        left: hasAvatar ? [2, 2, 0] : 0,
        right: hasAvatar ? [2, 2, 0] : 0,
        height: "2px",
        bg: "brand.border",
        transition: "0.15s ease all",
        transformOrigin: "center",
      }}
      _hover={{
        textDecoration: "none",
        bg: `${accent}14`,
        borderColor: `${accent}55`,
        transform: ["none", "none", "translateX(3px)"],
        zIndex: 1,
        _after: { transform: "scaleX(0)" },
      }}
      transition="0.14s ease all"
    >
      <Flex
        flex={1}
        minWidth={0}
        pr={hasAvatar ? [0, 0, 4] : 4}
        gap={hasAvatar ? [2.5, 2.5, 2] : 2}
        position="relative"
        alignItems={hasAvatar ? ["flex-start", "flex-start", "center"] : undefined}
      >
        {leading ? (
          <Flex
            width={`${leadingSize ?? 44}px`}
            height={`${leadingSize ?? 44}px`}
            flexShrink={0}
            alignItems="center"
            justifyContent="center"
            overflow="hidden"
            mt={hasAvatar ? [AVATAR_TEXT_OFFSET, AVATAR_TEXT_OFFSET, 0] : undefined}
            aria-hidden="true"
          >
            {leading}
          </Flex>
        ) : (
          <HoverArrow color={accent} />
        )}
        <Box
          minWidth={0}
          transition="transform 0.14s ease"
          _groupHover={
            leading
              ? undefined
              : { transform: ["none", "none", `translateX(${HOVER_ARROW_SHIFT})`] }
          }
        >
          <Flex alignItems="center" gap={2} flexWrap="wrap">
            <Text textStyle="listTitle">{title}</Text>
            <Box display={["none", "none", "block"]}>{badges}</Box>
          </Flex>
          {description && (
            <Text fontSize="12px" color="brand.textMuted" lineHeight="1.6" mt={1}>
              {description}
            </Text>
          )}
          {meta && (
            <Text textStyle="listMeta" mt={0.5} display={["block", "block", "none"]}>
              {meta}
            </Text>
          )}
        </Box>
      </Flex>
      {(meta || external || reserveExternalIconSpace) && (
        <Flex
          flexShrink={0}
          // On phones an avatar row's meta sits under the title, so this side
          // is empty and shouldn't hold back the text.
          display={
            hasAvatar && !external && !reserveExternalIconSpace
              ? ["none", "none", "flex"]
              : "flex"
          }
          alignItems="center"
          gap={2}
          alignSelf="stretch"
        >
          {meta && (
            <Text
              textStyle="listMeta"
              display={["none", "none", "block"]}
              whiteSpace="nowrap"
            >
              {meta}
            </Text>
          )}
          {(external || reserveExternalIconSpace) && (
            <Box
              boxSize={3}
              flexShrink={0}
              display="flex"
              alignItems="center"
              justifyContent="center"
            >
              {external && <ExternalLinkIcon boxSize={3} color="brand.textMuted" />}
            </Box>
          )}
        </Flex>
      )}
    </ChakraLink>
  );
};
