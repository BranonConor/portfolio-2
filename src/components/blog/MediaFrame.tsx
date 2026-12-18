"use client";

import type { ReactNode, Ref } from "react";
import { Box, Flex, Text } from "@chakra-ui/react";

interface MediaFrameProps {
  // Names the example, e.g. "Closed to reopened".
  title: string;
  // What you can do with it, e.g. "Compare" or "Step through".
  kind: string;
  // The visuals. They sit on a stage that is the same height in every frame.
  children: ReactNode;
  // Controls and step captions that belong with the visuals.
  footer?: ReactNode;
  // Italic note under the frame, styled like captions on other posts' media.
  caption?: ReactNode;
  figureRef?: Ref<HTMLDivElement>;
}

/**
 * One consistent, article-width card for every interactive example on a post,
 * so before/afters and steppers read as a family. A header names the example,
 * the stage keeps the same height on wide screens (content is centered, never
 * stretched or cropped), and an optional footer holds the controls.
 */
const MediaFrame: React.FC<MediaFrameProps> = ({
  title,
  kind,
  children,
  footer,
  caption,
  figureRef,
}) => (
  <Box px={[4, 5, 6]} mt={8} mb={4}>
    <Box as="figure" ref={figureRef} m={0}>
      <Box
        border="1px solid"
        borderColor="brand.border"
        borderRadius="10px"
        overflow="hidden"
        bg="brand.surface"
      >
        <Flex
          alignItems="center"
          justifyContent="space-between"
          columnGap={3}
          px={[3, 4]}
          py={2}
          borderBottom="1px solid"
          borderColor="brand.border"
        >
          <Flex alignItems="center" columnGap={2} minWidth={0}>
            <Box
              aria-hidden="true"
              flexShrink={0}
              width="8px"
              height="8px"
              borderRadius="50%"
              bg="#da70d6"
            />
            <Text
              fontSize="12px"
              fontWeight={500}
              lineHeight="1.4"
              color="brand.text"
            >
              {title}
            </Text>
          </Flex>
          <Text
            flexShrink={0}
            fontSize="11px"
            letterSpacing="0.04em"
            textTransform="uppercase"
            color="brand.textMuted"
          >
            {kind}
          </Text>
        </Flex>

        <Flex
          bg="brand.inputBg"
          px={[3, 5, 6]}
          py={[4, 5, 6]}
          minHeight={{ base: "auto", md: "480px" }}
          alignItems="center"
          justifyContent="center"
        >
          <Box width="100%">{children}</Box>
        </Flex>

        {footer && (
          <Box
            px={[3, 4]}
            py={3}
            borderTop="1px solid"
            borderColor="brand.border"
          >
            {footer}
          </Box>
        )}
      </Box>
      {caption && (
        <Text
          as="figcaption"
          fontStyle="italic"
          mt={2}
          fontSize="12px"
          lineHeight="1.5"
          color="brand.textMuted"
        >
          {caption}
        </Text>
      )}
    </Box>
  </Box>
);

export default MediaFrame;
