"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Box, Flex } from "@chakra-ui/react";
import { motion } from "framer-motion";
import { usePathname, useRouter } from "next/navigation";
import { REVERSE_BOOT_STORAGE_KEY, PIXEL_CURSOR, PAPER_BG_SX } from "@/lib/consoleTheme";
import { CARTRIDGES } from "@/lib/cartridges";
import { CartridgeNav } from "@/components/CartridgeNav";
import { ShellPowerButton } from "@/components/ShellPowerButton";
import { ShellSoundButton } from "@/components/ShellSoundButton";
import { ThemeModeButton } from "@/components/ThemeModeButton";
import { ThemeLogo } from "@/components/ThemeLogo";
import { CursorSparkles } from "@/components/boot-intro/CursorSparkles";
import { useBootChime } from "@/components/boot-intro/useBootChime";
import { proseFont } from "@/components/proseFont";
import { PixelTrailFooter } from "@/components/PixelTrailFooter";

// The exact same paper texture (grain + vignette, no scanlines) the boot
// intro's cartridge-select screen uses — so the "screen flicks on to
// paper" moment at the end of the boot sequence hands off to an identical
// surface underneath, rather than a different texture taking over the
// instant you land on a route.
const PaperTextureOverlay = () => (
  <Box aria-hidden="true" position="fixed" inset={0} pointerEvents="none" zIndex={0} sx={PAPER_BG_SX} />
);

/**
 * Persistent chrome shared by every "inside the console" route (About,
 * Blog, Projects, Engagements, In the Wild — everything except the
 * boot/cartridge-select home screen at "/"). Living in a route group layout
 * (rather than being re-rendered per page via `PageWrapper`, as it used to
 * be) means this stays mounted across navigations between those routes —
 * `CartridgeNav` in particular no longer unmounts/remounts on every route
 * change, so its per-cartridge tilt/position settle once and it only ever
 * pops up/down in place to reflect hover/active state, instead of resetting
 * and replaying its whole entrance every time you navigate.
 */
export default function ProductLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [poweringOff, setPoweringOff] = useState(false);
  const { muted, toggleMute } = useBootChime();

  // Keep the console route ready before the user presses ESC. In development,
  // an invalidated "/" route can otherwise spend several seconds compiling
  // after this page has already faded out, which looks like a stuck green
  // screen even though navigation is still pending.
  useEffect(() => {
    router.prefetch("/");
  }, [router]);

  // Themes the persistent hardware controls with the current route's
  // cartridge accent color so they remain part of each section's palette.
  const accentColor = useMemo(
    () => CARTRIDGES.find((c) => pathname.startsWith(c.href))?.color ?? "#332C1C",
    [pathname],
  );

  // Nested post pages render fixed up/down arrows at the right edge. The
  // sound control shifts one slot left on those routes to form a compact
  // right-side control cluster without reserving that space elsewhere.
  const isPostPage = pathname.includes("/posts/");

  // ESC reverses the "zoom in" from anywhere inside the console back out
  // to the dormant GBC on the home screen — visitors can re-enter (press
  // START again) at any time, it's never a one-way trip.
  const powerOff = useCallback(() => {
    setPoweringOff(true);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // A menu or dialog that already used this Escape (e.g. to close itself)
      // marks it as handled, so it shouldn't also shut the console down.
      if (event.key === "Escape" && !event.defaultPrevented) powerOff();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [powerOff]);

  useEffect(() => {
    if (!poweringOff) return;
    const timeout = window.setTimeout(() => {
      // Tells BootIntro (mounting fresh at "/") to play the console zooming
      // back OUT to its idle frame instead of just appearing there — the
      // reverse of the cartridge power-on zoom that brought us in.
      window.sessionStorage.setItem(REVERSE_BOOT_STORAGE_KEY, "1");
      router.push("/");
    }, 380);
    return () => window.clearTimeout(timeout);
  }, [poweringOff, router]);

  return (
    <Box
      as="main"
      id="main-content"
      className={proseFont.className}
      bg="brand.bg"
      minHeight="100vh"
      maxWidth="100%"
      width="100%"
      paddingY={0}
      display="flex"
      justifyContent="center"
      boxSizing="border-box"
      position="relative"
      overflow="hidden"
      zIndex={1}
      sx={{ cursor: PIXEL_CURSOR }}
    >
      <PaperTextureOverlay />
      <CursorSparkles />

      <Box
        as={motion.div}
        maxWidth="960px"
        position="relative"
        // Mobile needs a touch more headroom than the sm/md breakpoints:
        // the fixed hardware-control cluster and the active/hovered
        // CartridgeNav row (which peeks above this padding, then bumps up
        // further when active — see ROW_TOP/ACTIVE_Y) can otherwise overlap
        // around the top-left corner on narrow viewports.
        pt={[28, 24, 28]}
        pb={[10, 12, 16]}
        paddingX={[4, 6, 8]}
        width="100%"
        minHeight="100vh"
        boxSizing="border-box"
        display="flex"
        flexDirection="column"
        zIndex={1}
        initial={false}
        animate={
          poweringOff
            ? {
                opacity: 0,
                scale: 0.82,
                transition: { duration: 0.38, ease: "easeIn" },
              }
            : {
                y: 0,
                opacity: 1,
                scale: 1,
                transition: { duration: 0.4, ease: "easeOut" },
              }
        }
      >
        <Box position="relative" flex={1}>
          <CartridgeNav />
          {children}
        </Box>
        <PixelTrailFooter />
      </Box>

      {/* Mirrors the right-hand cluster's offsets and control size, so the
          two ends of the top bar line up. Each key's face sits inset inside
          its box, so this gap plus that inset (6px, or 4px on small phones)
          makes the space after the power key match the space between the
          right-hand keys (12px, or 8px). */}
      <Flex
        position="fixed"
        top="max(12px, env(safe-area-inset-top))"
        left="max(12px, env(safe-area-inset-left))"
        zIndex={101}
        alignItems="center"
        gap="6px"
        height="40px"
        sx={{ "@media (max-width: 420px)": { height: "34px", gap: "4px" } }}
      >
        <ShellPowerButton
          accentColor={accentColor}
          isActivating={poweringOff}
          onActivate={powerOff}
        />

        <Box
          as="button"
          type="button"
          onClick={powerOff}
          display="flex"
          alignItems="center"
          justifyContent="center"
          height="30px"
          minWidth={0}
          padding={0}
          bg="transparent"
          border="none"
          opacity={0.9}
          _hover={{ opacity: 1 }}
          _focusVisible={{
            outline: "2px solid",
            outlineColor: accentColor,
            outlineOffset: "3px",
            borderRadius: "3px",
          }}
          transition="0.15s ease opacity"
          aria-label="Branon Eusebio — return to the console home screen"
        >
          <ThemeLogo />
        </Box>
      </Flex>

      {/* Persistent sound/theme cluster. Post routes leave one control slot
          for the fixed arrow column; list pages anchor the pair at the edge. */}
      <Flex
        position="fixed"
        top="12px"
        right={isPostPage ? "52px" : "12px"}
        zIndex={101}
        alignItems="center"
        justifyContent="center"
        gap={0}
        transition="0.2s ease right"
        sx={{
          "@media (max-width: 420px)": {
            right: isPostPage ? "46px" : "12px",
          },
        }}
      >
        <ShellSoundButton accentColor={accentColor} muted={muted} onToggle={toggleMute} />
        <ThemeModeButton accentColor={accentColor} />
      </Flex>
    </Box>
  );
}
