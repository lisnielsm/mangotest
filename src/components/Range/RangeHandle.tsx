"use client";

import type { CSSProperties } from "react";
import styles from "./Range.module.css";

export type RangeHandleProps = {
  ariaLabel: string;
  value: number;
  ariaMin: number;
  ariaMax: number;
  leftPercent: number; // 0..100
  isDragging?: boolean;
  onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => void;
};

const RangeHandle = ({
  ariaLabel,
  value,
  ariaMin,
  ariaMax,
  leftPercent,
  isDragging,
  onPointerDown,
  onKeyDown,
}: RangeHandleProps) => {
  const style: CSSProperties = { left: `${leftPercent}%` };

  return (
    <div
      role="slider"
      aria-label={ariaLabel}
      aria-valuemin={ariaMin}
      aria-valuemax={ariaMax}
      aria-valuenow={value}
      tabIndex={0}
      className={[styles.handle, isDragging ? styles.dragging : ""].join(" ")}
      style={style}
      onPointerDown={onPointerDown}
      onKeyDown={onKeyDown}
    />
  );
};

export default RangeHandle;
