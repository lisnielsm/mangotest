"use client";

import Range from "@/components/Range/Range";
import BackButton from "./shared/BackButton";
import styles from "@/components/Range/Range.module.css";

export type Exercise2Data = { rangeValues: number[] };

type Exercise2Props =
  | { data: Exercise2Data; error?: never }
  | { data?: never; error: string };

const Exercise2 = (props: Exercise2Props) => {
  return (
    <main>
      <header className={styles.header}>
        <BackButton />
        <h1 style={{ margin: 0 }}>Exercise 2</h1>
      </header>

      <p>
        Select discrete values by dragging the handles or using <kbd>Tab</kbd> +{" "}
        <kbd>arrow keys</kbd>.
      </p>

      {"error" in props ? (
        <p role="alert">{props.error}</p>
      ) : (
        <Range mode="fixed" options={props.data.rangeValues} />
      )}
    </main>
  );
};

export default Exercise2;
