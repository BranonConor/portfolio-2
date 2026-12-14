"use client";

import { SoundMuteIcon } from "./boot-intro/SoundMuteIcon";
import { HardwareControlButton } from "./HardwareControlButton";

type ShellSoundButtonProps = {
  accentColor: string;
  muted: boolean;
  onToggle: () => void;
};

export function ShellSoundButton({
  accentColor,
  muted,
  onToggle,
}: ShellSoundButtonProps) {
  return (
    <HardwareControlButton
      type="button"
      accentColor={accentColor}
      active={muted}
      showStatusIndicator
      onClick={onToggle}
      aria-pressed={muted}
      aria-label={muted ? "Unmute sound effects" : "Mute sound effects"}
    >
      <SoundMuteIcon muted={muted} size={12} />
    </HardwareControlButton>
  );
}
