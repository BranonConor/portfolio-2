"use client";

import { HardwareControlButton } from "./HardwareControlButton";
import { PowerIcon } from "./PowerIcon";

type ShellPowerButtonProps = {
  accentColor: string;
  isActivating: boolean;
  onActivate: () => void;
};

/**
 * The console's power button: the same hardware key as the sound and theme
 * buttons on the right, with a power icon. It returns to the console home
 * screen, same as the logo beside it and the Escape key.
 */
export function ShellPowerButton({
  accentColor,
  isActivating,
  onActivate,
}: ShellPowerButtonProps) {
  return (
    <HardwareControlButton
      type="button"
      accentColor={accentColor}
      active={isActivating}
      onClick={onActivate}
      aria-label="Return to the console home screen"
      aria-keyshortcuts="Escape"
      title="Return to the console home screen (Escape)"
    >
      <PowerIcon size={12} />
    </HardwareControlButton>
  );
}
