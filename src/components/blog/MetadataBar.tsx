"use client";

import { Flex, Text } from "@chakra-ui/react";

interface IMetadataBarProps {
  date: string;
  category: string;
}

const MetadataBar: React.FC<IMetadataBarProps> = ({ date, category }) => {
  return (
    <Flex
      alignItems="center"
      justifyContent="flex-start"
      flexDirection="row"
      flexWrap="wrap"
      py={4}
      width="100%"
      mt={3}
      mb={[2, 3, 4]}
      columnGap={2}
      rowGap={2}
    >
      <Text
        as="span"
        display="inline-flex"
        alignItems="center"
        flex="none"
        whiteSpace="nowrap"
        fontSize="11px"
        py={1}
        px={3}
        bg="brand.bg"
        color="brand.textMuted"
        borderRadius="10px"
        border="1px solid"
        borderColor="brand.border"
      >
        {date}
      </Text>
      <Text
        as="span"
        display="inline-flex"
        alignItems="center"
        flex="none"
        whiteSpace="nowrap"
        fontSize="11px"
        py={1}
        px={3}
        bg="brand.bg"
        color="brand.textMuted"
        borderRadius="10px"
        border="1px solid"
        borderColor="brand.border"
      >
        {category}
      </Text>
    </Flex>
  );
};
export default MetadataBar;
