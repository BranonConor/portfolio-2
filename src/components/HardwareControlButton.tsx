"use client";

import {
  forwardRef,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type ReactNode,
} from "react";
import styles from "./HardwareControlButton.module.css";

type HardwareControlButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  accentColor: string;
  active?: boolean;
  children: ReactNode;
  showStatusIndicator?: boolean;
};

type HardwareControlStyle = CSSProperties & {
  "--hardware-focus": string;
};

export const HardwareControlButton = forwardRef<
  HTMLButtonElement,
  HardwareControlButtonProps
>(function HardwareControlButton(
  {
    accentColor,
    active = false,
    children,
    className,
    showStatusIndicator = false,
    style,
    ...props
  },
  ref,
) {
  return (
    <button
      {...props}
      ref={ref}
      className={[styles.control, className].filter(Boolean).join(" ")}
      data-active={active ? "true" : undefined}
      style={
        {
          ...style,
          "--hardware-focus": accentColor,
        } as HardwareControlStyle
      }
    >
      <span className={styles.unit}>
        <span className={styles.icon}>{children}</span>
        {showStatusIndicator ? <span aria-hidden="true" className={styles.status} /> : null}
      </span>
    </button>
  );
});
