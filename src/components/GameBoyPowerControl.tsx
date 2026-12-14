"use client";

import type { CSSProperties } from "react";
import styles from "./GameBoyPowerControl.module.css";

type GameBoyPowerControlProps = {
  accentColor: string;
  isActivating: boolean;
  onActivate: () => void;
};

type PowerControlProperties = CSSProperties & {
  "--power-accent": string;
};

export function GameBoyPowerControl({
  accentColor,
  isActivating,
  onActivate,
}: GameBoyPowerControlProps) {
  return (
    <button
      type="button"
      className={styles.control}
      style={{ "--power-accent": accentColor } as PowerControlProperties}
      data-activating={isActivating}
      onClick={onActivate}
      aria-label="Return to the console home screen"
      aria-keyshortcuts="Escape"
      title="Return to the console home screen (Escape)"
    >
      <span className={styles.housing} aria-hidden="true">
        <span className={styles.slot}>
          <span className={styles.lens} />
          <span className={styles.slider} />
        </span>
      </span>
    </button>
  );
}
