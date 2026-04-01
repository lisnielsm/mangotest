"use client";

import Range from "@/components/Range/Range";
import BackButton from "@/components/shared/BackButton";
import styles from "@/components/Range/Range.module.css";

export type Exercise1Data = { min: number; max: number };

type Exercise1Props =
  | { data: Exercise1Data; error?: never }
  | { data?: never; error: string };

const Exercise1 = (props: Exercise1Props) => {
  return (
    <main>
      <header className={styles.header}>
        <BackButton />
        <h1 style={{ margin: 0 }}>Exercise 1</h1>
      </header>

      <p>
        Adjust the range by dragging the handles or using <kbd>Tab</kbd> +{" "}
        <kbd>arrow keys</kbd>.
      </p>

      {"error" in props ? (
        <p role="alert">{props.error}</p>
      ) : (
        <Range mode="normal" axisMin={props.data.min} axisMax={props.data.max} />
      )}
    </main>
  );
};

export default Exercise1;
