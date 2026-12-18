"use client";

import { useEffect, useRef, useState } from "react";
import { Box, Flex, Text, VisuallyHidden } from "@chakra-ui/react";
import NextImage from "next/image";
import { proseFont } from "../proseFont";
import MediaFrame from "./MediaFrame";

export type StepperFrame = {
  src: string;
  // Short label for the step button, e.g. "Closed".
  label: string;
  // Describes what this screenshot shows, for screen readers.
  alt: string;
  // Plain-language sentence shown under the image for this step.
  caption: string;
};

interface FrameStepperProps {
  frames: StepperFrame[];
  // All frames share one size so they cross-fade without the page jumping.
  width: number;
  height: number;
  // Names the example in the frame header and the group of step buttons.
  title: string;
  // How long each frame stays up while it is playing on its own.
  intervalMs?: number;
  // Widest the screenshot gets. Match it to the screenshot's own CSS size so
  // text stays as crisp and readable as it was captured.
  maxWidth?: string;
  // A note that stays put under the frame whatever the current step is.
  note?: string;
}

const ACCENT = "#da70d6";

type Motion = "unknown" | "ok" | "reduced";

const buttonStyles = {
  className: proseFont.className,
  fontSize: "12px",
  letterSpacing: "0.02em",
  lineHeight: "1.3",
  minHeight: "36px",
  paddingX: 3,
  paddingY: 1.5,
  border: "2px solid",
  borderRadius: "10px",
  cursor: "pointer",
  transition: "0.12s ease all",
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "brand.accent",
    outlineOffset: "2px",
  },
};

/**
 * A short sequence of real screenshots that can play on its own or be stepped
 * through by hand. It plays only when the visitor has not asked their device
 * for reduced motion, pauses whenever it is scrolled out of view, and always
 * offers a pause button plus one button per step, so nobody has to watch it
 * move to follow the story.
 */
const FrameStepper: React.FC<FrameStepperProps> = ({
  frames,
  width,
  height,
  title,
  intervalMs = 2600,
  maxWidth = "356px",
  note,
}) => {
  const [index, setIndex] = useState(0);
  const [motion, setMotion] = useState<Motion>("unknown");
  const [wantsPlay, setWantsPlay] = useState(true);
  const [inView, setInView] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const figureRef = useRef<HTMLDivElement>(null);

  // Follow the device's reduced-motion setting, including live changes.
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setMotion(query.matches ? "reduced" : "ok");
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  // Only spend time animating while the figure is actually on screen.
  useEffect(() => {
    const el = figureRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.4 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const playing = motion === "ok" && wantsPlay && inView;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(
      () => setIndex((current) => (current + 1) % frames.length),
      intervalMs,
    );
    return () => window.clearInterval(timer);
  }, [playing, intervalMs, frames.length]);

  const goTo = (next: number) => {
    setIndex(next);
    // Picking a step by hand takes over from the autoplay.
    setWantsPlay(false);
    setAnnouncement(frames[next].caption);
  };

  const fade = motion === "ok" ? "opacity 0.5s ease" : "none";

  return (
    <MediaFrame
      title={title}
      kind="Step through"
      figureRef={figureRef}
      caption={note}
      footer={
        <>
          <Flex alignItems="center" flexWrap="wrap" columnGap={4} rowGap={2}>
            <Flex role="group" aria-label={title} flexWrap="wrap" gap={2}>
              {frames.map((frame, i) => {
                const active = i === index;
                return (
                  <Box
                    as="button"
                    type="button"
                    key={frame.src}
                    aria-pressed={active}
                    onClick={() => goTo(i)}
                    {...buttonStyles}
                    color={active ? "brand.text" : "brand.textMuted"}
                    bg={active ? `${ACCENT}18` : "brand.surface"}
                    borderColor={active ? `${ACCENT}55` : "brand.border"}
                    _hover={{
                      borderColor: `${ACCENT}55`,
                      color: "brand.text",
                      bg: `${ACCENT}18`,
                    }}
                  >
                    {`${i + 1}. ${frame.label}`}
                  </Box>
                );
              })}
            </Flex>
            {motion === "ok" && (
              <Box
                as="button"
                type="button"
                onClick={() => setWantsPlay((value) => !value)}
                {...buttonStyles}
                color="brand.textMuted"
                bg="transparent"
                borderColor="transparent"
                textDecoration="underline"
                textUnderlineOffset="3px"
                _hover={{ color: "brand.text" }}
              >
                {wantsPlay ? "Pause animation" : "Play animation"}
              </Box>
            )}
          </Flex>

          {/* Every caption sits in the same grid cell, so the tallest one sets
              the height and the page doesn't jump as the steps change. */}
          <Box display="grid" mt={3}>
            {frames.map((frame, i) => (
              <Text
                key={frame.src}
                gridArea="1 / 1"
                fontSize="14px"
                lineHeight="1.5"
                color="brand.text"
                visibility={i === index ? "visible" : "hidden"}
              >
                {frame.caption}
              </Text>
            ))}
          </Box>
          <VisuallyHidden role="status">{announcement}</VisuallyHidden>
          {motion === "reduced" && (
            <Text mt={2} fontSize="12px" lineHeight="1.5" color="brand.textMuted">
              Your device asks for reduced motion, so this stays still. Use the
              buttons to step through.
            </Text>
          )}
        </>
      }
    >
      <Box
        position="relative"
        width="100%"
        maxWidth={maxWidth}
        mx="auto"
        sx={{ aspectRatio: `${width} / ${height}` }}
        borderRadius="8px"
        overflow="hidden"
        border="1px solid"
        borderColor="brand.border"
        bg="#ffffff"
      >
        {frames.map((frame, i) => (
          <NextImage
            key={frame.src}
            src={frame.src}
            alt={i === index ? frame.alt : ""}
            aria-hidden={i === index ? undefined : true}
            fill
            sizes="(max-width: 768px) calc(100vw - 96px), 560px"
            style={{
              objectFit: "contain",
              opacity: i === index ? 1 : 0,
              transition: fade,
            }}
          />
        ))}
      </Box>
    </MediaFrame>
  );
};

export default FrameStepper;
