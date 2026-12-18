"use client";

import { useMemo, useRef } from "react";
import type { ReactNode } from "react";
import {
  Box,
  Flex,
  Menu,
  MenuButton,
  MenuItemOption,
  MenuList,
  MenuOptionGroup,
  Portal,
} from "@chakra-ui/react";
import { ChevronDownIcon } from "@chakra-ui/icons";
import { proseFont } from "./proseFont";

export interface RetroFilterMenuOption {
  value: string;
  label: string;
  // How many results picking this option would show.
  count?: number;
  icon?: ReactNode;
}

interface RetroFilterMenuProps {
  // Chip text while nothing is picked, e.g. "Company".
  label: string;
  // Text of the row that clears the filter, e.g. "All companies".
  allLabel: string;
  options: RetroFilterMenuOption[];
  // The picked option's value, or "" when nothing is picked.
  value: string;
  onChange: (value: string) => void;
  color: string;
  // Horizontal padding in Chakra spacing units; match the neighboring chips.
  paddingX?: number;
}

const halfStyles = {
  className: proseFont.className,
  fontSize: "12px",
  letterSpacing: "0.02em",
  lineHeight: "1.3",
  paddingY: 1,
  cursor: "pointer",
  transition: "0.12s ease background-color",
};

/**
 * A filter chip that opens a short list of choices, styled to sit beside
 * RetroFilterPill. Built on Chakra's Menu, so it opens from the keyboard
 * (Enter, Space or arrow keys), moves with the arrow keys, jumps by typing
 * and closes with Escape. Rows are comfortably tall for touch, and the list
 * renders in a portal so a card's edges never clip it.
 *
 * Once something is picked the chip becomes a compound button group: a
 * clear (×) button on the left and the menu button on the right, sharing one
 * border but staying two separate controls. Clearing moves focus to the menu
 * button, so keyboard users never lose their place. Picking the "all" row
 * clears it too.
 *
 * The list hangs from the whole chip, not from the menu button inside it, so
 * its left edge lines up with the chip's outer edge (clear segment and the
 * 2px border included).
 */
export const RetroFilterMenu: React.FC<RetroFilterMenuProps> = ({
  label,
  allLabel,
  options,
  value,
  onChange,
  color,
  paddingX = 2.5,
}) => {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const chipRef = useRef<HTMLDivElement>(null);
  const selected = options.find((option) => option.value === value);
  const active = Boolean(selected);
  const highlight = `${color}18`;
  const halfHover = `${color}2b`;
  // Sits inside the group, so the ring is drawn inward and can't be clipped.
  const focusRing = {
    outline: "2px solid",
    outlineColor: "brand.accent",
    outlineOffset: "-3px",
  };

  const clear = () => {
    // The × button is about to unmount, so hand focus over first.
    triggerRef.current?.focus();
    onChange("");
  };

  // Popper anchors the list to the menu button. Sliding it left by the gap
  // between the chip's outer edge and that button lines the list up with the
  // chip. It's measured on every update, so it stays right whether or not the
  // clear segment is showing. The 8 is Chakra's default distance below the chip.
  const alignToChip = useMemo(
    () => [
      {
        name: "offset",
        options: {
          offset: () => {
            const chip = chipRef.current?.getBoundingClientRect();
            const trigger = triggerRef.current?.getBoundingClientRect();
            return [chip && trigger ? chip.left - trigger.left : 0, 8];
          },
        },
      },
    ],
    [],
  );

  return (
    <Menu placement="bottom-start" isLazy modifiers={alignToChip}>
      {({ isOpen }) => (
        <>
          <Flex
            ref={chipRef}
            alignItems="stretch"
            overflow="hidden"
            border="2px solid"
            borderRadius="10px"
            color={active || isOpen ? "brand.text" : "brand.textMuted"}
            bg={active || isOpen ? highlight : "brand.surface"}
            borderColor={active || isOpen ? `${color}55` : "brand.border"}
            transition="0.12s ease all"
            _hover={{
              borderColor: `${color}55`,
              color: "brand.text",
              bg: highlight,
            }}
          >
            {selected && (
              <Box
                as="button"
                type="button"
                onClick={clear}
                aria-label={`Clear ${label.toLowerCase()} filter: ${selected.label}`}
                {...halfStyles}
                paddingX={2}
                color="inherit"
                borderRight="2px solid"
                borderColor={`${color}55`}
                _hover={{ bg: halfHover }}
                _focusVisible={focusRing}
              >
                <span aria-hidden="true">×</span>
              </Box>
            )}
            <MenuButton
              ref={triggerRef}
              {...halfStyles}
              paddingX={paddingX}
              color="inherit"
              _hover={{ bg: halfHover }}
              _focusVisible={focusRing}
            >
              <Flex as="span" alignItems="center" gap={1}>
                {selected ? `${label}: ${selected.label}` : label}
                <ChevronDownIcon boxSize={4} />
              </Flex>
            </MenuButton>
          </Flex>
          <Portal>
            <MenuList
              className={proseFont.className}
              bg="brand.surface"
              color="brand.text"
              border="2px solid"
              borderColor="brand.border"
              borderRadius="10px"
              boxShadow="0 8px 20px rgba(0, 0, 0, 0.14)"
              py={1}
              minWidth="220px"
              maxHeight="min(60vh, 340px)"
              overflowY="auto"
              zIndex={20}
            >
              <MenuOptionGroup
                type="radio"
                value={value}
                onChange={(next) =>
                  onChange(Array.isArray(next) ? next[0] : next)
                }
              >
                {[{ value: "", label: allLabel } as RetroFilterMenuOption]
                  .concat(options)
                  .map((option) => (
                    <MenuItemOption
                      key={option.value || "all"}
                      value={option.value}
                      isDisabled={option.count === 0 && option.value !== value}
                      fontSize="12px"
                      minHeight="40px"
                      bg="transparent"
                      _hover={{ bg: highlight }}
                      _focus={{ bg: highlight }}
                      _disabled={{ opacity: 0.45, cursor: "not-allowed" }}
                      iconSpacing={2}
                    >
                      <Flex alignItems="center" gap={2}>
                        {option.icon}
                        <Box as="span" flex={1} minWidth={0}>
                          {option.label}
                        </Box>
                        {option.count !== undefined && (
                          <Box
                            as="span"
                            color="brand.textMuted"
                            fontSize="11px"
                          >
                            {option.count}
                          </Box>
                        )}
                      </Flex>
                    </MenuItemOption>
                  ))}
              </MenuOptionGroup>
            </MenuList>
          </Portal>
        </>
      )}
    </Menu>
  );
};
