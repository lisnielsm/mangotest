"use client";

import { useEffect, useState } from "react";

import Range from "@/components/Range/Range";
import {
  fetchNormalRange,
  type NormalRangeResponse,
} from "@/services/rangeService";
import BackButton from "@/components/shared/BackButton";
import styles from "@/components/Range/Range.module.css";

const Exercise1 = () => {
  const [data, setData] = useState<NormalRangeResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const res = await fetchNormalRange();
        if (cancelled) return;
        setData(res);
      } catch (e) {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : "Unknown error");
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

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

      {error ? (
        <p role="alert">{error}</p>
      ) : !data ? (
        <p>Loading...</p>
      ) : (
        <Range mode="normal" axisMin={data.min} axisMax={data.max} />
      )}
    </main>
  );
};

export default Exercise1;
