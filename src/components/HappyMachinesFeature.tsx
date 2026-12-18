"use client";

import {
  Box,
  Flex,
  Link as ChakraLink,
  Text,
  VisuallyHidden,
  visuallyHiddenStyle,
} from "@chakra-ui/react";
import { ExternalLinkIcon } from "@chakra-ui/icons";
import { pixelFont } from "@/components/boot-intro/pixelFont";
import { proseFont } from "@/components/proseFont";
import { HappyMachinesFace } from "@/components/HappyMachinesFace";
import { HappyMachinesDither } from "@/components/HappyMachinesDither";

interface HappyMachinesFeatureProps {
  name: string;
  pitch: string;
  // Visible domain, e.g. "happymachines.xyz".
  cta: string;
  href: string;
}

// The colors of the lab site's hero: ivory on near-black, with its faint
// twelve-column rules. The card keeps them in both color modes, so it reads as
// a small window into that site.
const IVORY = "#f8f3e5";
const NEAR_BLACK = "#111314";
const GRAPHITE = "#25282a";
const COLUMN_RULES = `repeating-linear-gradient(90deg, transparent 0, transparent calc(8.333% - 1px), rgba(248, 243, 229, 0.05) calc(8.333% - 1px), rgba(248, 243, 229, 0.05) 8.333%)`;

/**
 * One big, hero-style link to the HappyMachines lab. It borrows the lab
 * site's hero: ivory type on near-black, the face, and a little of its dithered
 * glyphs in the corners. The whole card is the single link, and the face and
 * glyphs are decorative. The external-link icon matches the one on the list
 * items below it. On phones the written URL gives way to that icon in the
 * corner, to keep the card compact while still showing that a tap leaves the
 * site.
 */
export const HappyMachinesFeature: React.FC<HappyMachinesFeatureProps> = ({
  name,
  pitch,
  cta,
  href,
}) => (
  <ChakraLink
    href={href}
    isExternal
    rel="noopener noreferrer"
    // Not role="group": that would replace the link role and its name.
    data-group
    display="flex"
    alignItems="center"
    gap={[4, 5, 7]}
    paddingX={[4, 5, 6]}
    // Taller top and bottom padding leaves room for the corner glyphs above
    // and below the copy.
    paddingY={[4, 7, 8]}
    position="relative"
    overflow="hidden"
    isolation="isolate"
    bg={NEAR_BLACK}
    backgroundImage={COLUMN_RULES}
    color={IVORY}
    border="2px solid"
    borderColor={GRAPHITE}
    // The graphite rim vanishes on a dark page, so an ivory rim takes over.
    _dark={{ borderColor: "rgba(248, 243, 229, 0.32)" }}
    borderRadius="10px"
    transition="0.14s ease all"
    _hover={{
      textDecoration: "none",
      color: IVORY,
      transform: ["none", "none", "translateX(3px)"],
    }}
    _focusVisible={{
      outline: "3px solid",
      outlineColor: "brand.text",
      outlineOffset: "3px",
    }}
    sx={{
      "--face-size": "120px",
      "@media (min-width: 768px)": { "--face-size": "144px" },
      // Too narrow for the name beside a big face, which would break
      // mid-word, so the face moves above the text, on the left.
      "@media (max-width: 559px)": {
        "--face-size": "88px",
        flexDirection: "column-reverse",
        alignItems: "stretch",
      },
      "@media (prefers-reduced-motion: reduce)": {
        transition: "none",
        "&:hover": { transform: "none" },
      },
    }}
  >
    <HappyMachinesDither />
    <Box position="relative" minWidth={0} flex={1} width="100%">
      <Text
        as="span"
        display="block"
        className={pixelFont.className}
        fontSize={["13px", "16px", "20px"]}
        lineHeight="1.3"
        letterSpacing="0.02em"
      >
        {name}
      </Text>
      <Text
        as="span"
        display="block"
        className={proseFont.className}
        fontSize={["13px", "14px"]}
        lineHeight="1.5"
        mt={2}
        maxWidth="44ch"
        // Keeps "design lab" together when the line has to break.
        sx={{ textWrap: "balance" }}
      >
        {pitch}
      </Text>
      <Flex
        as="span"
        // Matches the pitch's gap above (mt={2}). Measured by eye on the
        // letter shapes rather than the boxes: the pitch's lighter leading
        // made a 12px margin read about 4px looser than the title's gap.
        mt={2}
        width="fit-content"
        alignItems="center"
        gap={1.5}
        className={proseFont.className}
        fontSize={["12px", "13px"]}
        fontWeight={500}
        sx={{
          // Underlined while the card is hovered or focused, like any link.
          "[data-group]:hover &, [data-group]:focus-visible &": {
            textDecoration: "underline",
            textUnderlineOffset: "3px",
          },
          // Phones drop the written URL. It stays in the link, hidden from
          // view only, so the link still says where it goes.
          "@media (max-width: 559px)": visuallyHiddenStyle,
        }}
      >
        <span>{cta}</span>
        <Box
          as="span"
          aria-hidden="true"
          lineHeight={0}
          transition="transform 0.18s ease"
          _groupHover={{ transform: "translate(2px, -2px)" }}
          sx={{
            "@media (prefers-reduced-motion: reduce)": {
              transition: "none",
              "[data-group]:hover &": { transform: "none" },
            },
          }}
        >
          {/* Same icon and size (boxSize 3) as the external links in the
              list items below, e.g. TopLevelListItem. */}
          <ExternalLinkIcon boxSize={3} />
        </Box>
      </Flex>
      <VisuallyHidden>(opens in a new tab)</VisuallyHidden>
    </Box>
    <Box
      as="span"
      aria-hidden="true"
      display="none"
      position="absolute"
      top="14px"
      right="14px"
      zIndex={1}
      lineHeight={0}
      color={IVORY}
      opacity={0.85}
      transition="transform 0.18s ease"
      sx={{
        "@media (max-width: 559px)": { display: "block" },
        "[data-group]:hover &": { transform: "translate(2px, -2px)" },
        "@media (prefers-reduced-motion: reduce)": {
          transition: "none",
          "[data-group]:hover &": { transform: "none" },
        },
      }}
    >
      <ExternalLinkIcon boxSize={3} />
    </Box>
    <Box
      position="relative"
      flexShrink={0}
      width="var(--face-size)"
      height="var(--face-size)"
      // The face art fills only the middle third of its box, so the empty
      // top and bottom are folded into the card's padding.
      marginY="calc(var(--face-size) * -0.2)"
      sx={{
        "@media (max-width: 559px)": {
          alignSelf: "flex-start",
          // The art starts a tenth of the way into its box (the chevron's
          // edge is at x=60 of the 50-150 viewBox). Pulling the box left by
          // that much lines the art's edge up with the copy's edge.
          marginLeft: "calc(var(--face-size) * -0.1)",
        },
      }}
    >
      <HappyMachinesFace />
    </Box>
  </ChakraLink>
);
