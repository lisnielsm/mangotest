"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./Range.module.css";

function formatCurrencyEUR(value: number): string {
  const fractionDigits = Number.isInteger(value) ? 0 : 2;
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: 2,
  }).format(value);
}

export type RangeLabelsProps =
  | {
      mode: "normal";
      value: number;
      ariaLabel: string;
      onCommit: (next: number) => void;
    }
  | {
      mode: "fixed";
      value: number;
      ariaLabel: string;
    };

function parseNumberLoose(input: string): number | null {
  const normalized = input.trim().replace(",", ".");
  if (normalized.length === 0) return null;
  const num = Number(normalized);
  if (Number.isNaN(num)) return null;
  return num;
}

const RangeLabels = (props: RangeLabelsProps) => {
  if (props.mode === "fixed") {
    return (
      <div className={styles.labelValue} aria-label={props.ariaLabel}>
        {formatCurrencyEUR(props.value)}
      </div>
    );
  }

  return (
    <NormalLabel
      ariaLabel={props.ariaLabel}
      value={props.value}
      onCommit={props.onCommit}
    />
  );
};

function NormalLabel({
  ariaLabel,
  value,
  onCommit,
}: {
  ariaLabel: string;
  value: number;
  onCommit: (next: number) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(value));
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!editing) return;
    setDraft(String(value));
    // Focus after state update.
    requestAnimationFrame(() => inputRef.current?.focus());
  }, [editing, value]);

  function commit() {
    const num = parseNumberLoose(draft);
    if (num === null) {
      setDraft(String(value));
      setEditing(false);
      return;
    }
    onCommit(num);
    setEditing(false);
  }

  return (
    <>
      {!editing ? (
        <button
          type="button"
          className={styles.labelButton}
          aria-label={ariaLabel}
          onClick={() => setEditing(true)}
        >
          {formatCurrencyEUR(value)}
        </button>
      ) : (
        <input
          ref={inputRef}
          className={styles.labelInput}
          aria-label={ariaLabel}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            // UX requirement: while editing, up/down adjusts value by 1.
            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
              e.preventDefault();
              const current = parseNumberLoose(draft) ?? value;
              const delta = e.key === "ArrowUp" ? 1 : -1;
              const next = Math.max(0, current + delta); // never allow negative numbers
              setDraft(String(next));
              return;
            }

            if (e.key === "Enter") {
              e.preventDefault();
              commit();
              return;
            }
            if (e.key === "Escape") {
              e.preventDefault();
              setDraft(String(value));
              setEditing(false);
            }
          }}
          onBlur={() => commit()}
          inputMode="decimal"
        />
      )}
    </>
  );
}

export default RangeLabels;

