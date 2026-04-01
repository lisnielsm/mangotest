import { useEffect, useMemo, useRef, useState } from "react";
import type {
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
} from "react";
import {
  clamp,
  nearestDiscreteIndex,
  normalStepForAxis,
  snapToStep,
} from "@/lib/rangeMath";
import type { RangeProps } from "../components/Range/Range";

type HandleId = "min" | "max";

function leftPercentForNormal(value: number, axisMin: number, axisMax: number) {
  const span = axisMax - axisMin;
  if (span === 0) return 0;
  return ((value - axisMin) / span) * 100;
}

function leftPercentForFixed(index: number, count: number) {
  if (count <= 1) return 0;
  return (index / (count - 1)) * 100;
}

export function useRangeController(props: RangeProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);

  const [draggingHandle, setDraggingHandle] = useState<HandleId | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Refs to avoid stale closures while dragging.
  const lowerRef = useRef<number>(0);
  const upperRef = useRef<number>(0);

  const fixedLowerIndexRef = useRef<number>(0);
  const fixedUpperIndexRef = useRef<number>(0);

  const dragBoundsRef = useRef<{ left: number; width: number } | null>(null);

  const mode = props.mode;
  const isNormal = mode === "normal";

  // Normal mode state
  const [normalLower, setNormalLower] = useState(isNormal ? props.axisMin : 0);
  const [normalUpper, setNormalUpper] = useState(isNormal ? props.axisMax : 0);

  // Fixed mode state
  const [fixedLowerIndex, setFixedLowerIndex] = useState(0);
  const [fixedUpperIndex, setFixedUpperIndex] = useState(
    isNormal ? 0 : Math.max(0, props.options.length - 1),
  );

  const normalStep = useMemo(() => {
    if (!isNormal) return 1;
    return normalStepForAxis(props.axisMin, props.axisMax);
  }, [isNormal, props]);

  // Keep refs in sync for pointermove updates.
  useEffect(() => {
    if (!isNormal) return;
    lowerRef.current = normalLower;
    upperRef.current = normalUpper;
  }, [isNormal, normalLower, normalUpper]);

  useEffect(() => {
    if (isNormal) return;
    fixedLowerIndexRef.current = fixedLowerIndex;
    fixedUpperIndexRef.current = fixedUpperIndex;
  }, [isNormal, fixedLowerIndex, fixedUpperIndex]);

  useEffect(() => {
    if (draggingHandle === null) return;

    function onPointerMove(e: PointerEvent) {
      if (!dragBoundsRef.current) return;

      const { left, width } = dragBoundsRef.current;
      if (width <= 0) return;

      const ratio = clamp((e.clientX - left) / width, 0, 1);

      if (isNormal) {
        const raw = props.axisMin + ratio * (props.axisMax - props.axisMin);
        const snapped = snapToStep(raw, normalStep);

        if (draggingHandle === "min") {
          const next = clamp(snapped, props.axisMin, upperRef.current);
          setNormalLower(next);
        } else {
          const next = clamp(snapped, lowerRef.current, props.axisMax);
          setNormalUpper(next);
        }
        return;
      }

      const count = props.options.length;
      const idx = nearestDiscreteIndex(ratio, count);

      if (draggingHandle === "min") {
        const nextIdx = clamp(idx, 0, fixedUpperIndexRef.current);
        setFixedLowerIndex(nextIdx);
      } else {
        const nextIdx = clamp(idx, fixedLowerIndexRef.current, count - 1);
        setFixedUpperIndex(nextIdx);
      }
    }

    function endDrag() {
      setDraggingHandle(null);
      setIsDragging(false);
      dragBoundsRef.current = null;
    }

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", endDrag);
      window.removeEventListener("pointercancel", endDrag);
    };
  }, [draggingHandle, isNormal, normalStep, props]);

  function onHandlePointerDown(handle: HandleId) {
    return (e: ReactPointerEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      const el = trackRef.current;
      if (!el) return;

      // Ensure the handle keeps receiving pointer events.
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // setPointerCapture can fail in some environments; dragging still works via window events.
      }

      const rect = el.getBoundingClientRect();
      dragBoundsRef.current = { left: rect.left, width: rect.width };
      setDraggingHandle(handle);
      setIsDragging(true);
    };
  }

  const view = useMemo(() => {
    if (isNormal) {
      const leftLower = leftPercentForNormal(
        normalLower,
        props.axisMin,
        props.axisMax,
      );
      const leftUpper = leftPercentForNormal(
        normalUpper,
        props.axisMin,
        props.axisMax,
      );
      return {
        lowerValue: normalLower,
        upperValue: normalUpper,
        leftLower,
        leftUpper,
      };
    }

    const lowerValue = props.options[fixedLowerIndex] ?? props.options[0] ?? 0;
    const upperValue =
      props.options[fixedUpperIndex] ??
      props.options[props.options.length - 1] ??
      0;

    const leftLower = leftPercentForFixed(
      fixedLowerIndex,
      props.options.length,
    );
    const leftUpper = leftPercentForFixed(
      fixedUpperIndex,
      props.options.length,
    );

    return { lowerValue, upperValue, leftLower, leftUpper };
  }, [
    fixedLowerIndex,
    fixedUpperIndex,
    isNormal,
    normalLower,
    normalUpper,
    props,
  ]);

  function commitMin(next: number) {
    if (!isNormal) return;
    const clamped = clamp(next, props.axisMin, upperRef.current);
    setNormalLower(clamped);
  }

  function commitMax(next: number) {
    if (!isNormal) return;
    const clamped = clamp(next, lowerRef.current, props.axisMax);
    setNormalUpper(clamped);
  }

  const onMinKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (
      e.key !== "ArrowLeft" &&
      e.key !== "ArrowRight" &&
      e.key !== "Home" &&
      e.key !== "End"
    )
      return;
    e.preventDefault();

    if (isNormal) {
      if (e.key === "ArrowLeft") {
        commitMin(normalLower - normalStep);
      } else if (e.key === "ArrowRight") {
        commitMin(normalLower + normalStep);
      } else if (e.key === "Home") {
        commitMin(props.axisMin);
      } else if (e.key === "End") {
        commitMin(upperRef.current);
      }
      return;
    }

    const count = props.options.length;
    if (count <= 0) return;

    if (e.key === "ArrowLeft") {
      setFixedLowerIndex((i) => clamp(i - 1, 0, fixedUpperIndexRef.current));
    } else if (e.key === "ArrowRight") {
      setFixedLowerIndex((i) => clamp(i + 1, 0, fixedUpperIndexRef.current));
    } else if (e.key === "Home") {
      setFixedLowerIndex(0);
    } else if (e.key === "End") {
      setFixedLowerIndex(fixedUpperIndexRef.current);
    }
  };

  const onMaxKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (
      e.key !== "ArrowLeft" &&
      e.key !== "ArrowRight" &&
      e.key !== "Home" &&
      e.key !== "End"
    )
      return;
    e.preventDefault();

    if (isNormal) {
      if (e.key === "ArrowLeft") {
        commitMax(normalUpper - normalStep);
      } else if (e.key === "ArrowRight") {
        commitMax(normalUpper + normalStep);
      } else if (e.key === "Home") {
        commitMax(lowerRef.current);
      } else if (e.key === "End") {
        commitMax(props.axisMax);
      }
      return;
    }

    const count = props.options.length;
    if (count <= 0) return;

    if (e.key === "ArrowLeft") {
      setFixedUpperIndex((i) =>
        clamp(i - 1, fixedLowerIndexRef.current, count - 1),
      );
    } else if (e.key === "ArrowRight") {
      setFixedUpperIndex((i) =>
        clamp(i + 1, fixedLowerIndexRef.current, count - 1),
      );
    } else if (e.key === "Home") {
      setFixedUpperIndex(fixedLowerIndexRef.current);
    } else if (e.key === "End") {
      setFixedUpperIndex(count - 1);
    }
  };

  const fillLeft = Math.min(view.leftLower, view.leftUpper);
  const fillRight = Math.max(view.leftLower, view.leftUpper);
  const fillWidth = Math.max(0, fillRight - fillLeft);

  const minAriaMin = isNormal ? props.axisMin : (props.options[0] ?? 0);
  const minAriaMax = isNormal ? view.upperValue : view.upperValue;
  const maxAriaMin = isNormal ? view.lowerValue : view.lowerValue;
  const maxAriaMax = isNormal
    ? props.axisMax
    : (props.options[props.options.length - 1] ?? 0);

  return {
    mode,
    isNormal,
    trackRef,

    isDragging,
    draggingHandle,

    view,
    fillLeft,
    fillWidth,

    minAriaMin,
    minAriaMax,
    maxAriaMin,
    maxAriaMax,

    commitMin,
    commitMax,
    onHandlePointerDown,
    onMinKeyDown,
    onMaxKeyDown,
  };
}
