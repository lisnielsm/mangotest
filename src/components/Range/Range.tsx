"use client";

import RangeHandle from "./RangeHandle";
import RangeLabels from "./RangeLabels";
import styles from "./Range.module.css";
import { useRangeController } from "../../hooks/useRangeController";

export type RangeMode = "normal" | "fixed";

type NormalRangeProps = {
  mode: "normal";
  axisMin: number;
  axisMax: number;
};

type FixedRangeProps = {
  mode: "fixed";
  options: number[];
};

export type RangeProps = NormalRangeProps | FixedRangeProps;

const Range = (props: RangeProps) => {
  const controller = useRangeController(props);

  return (
    <div className={styles.container}>
      <div className={styles.row}>
        <div className={styles.side}>
          <RangeLabels
            mode={controller.mode}
            ariaLabel="Minimum value"
            value={controller.view.lowerValue}
            onCommit={controller.commitMin}
          />
        </div>

        <div className={styles.trackWrapper}>
          <div ref={controller.trackRef} className={styles.track}>
            <div
              className={styles.fill}
              style={{
                left: `${controller.fillLeft}%`,
                width: `${controller.fillWidth}%`,
              }}
            />
            <RangeHandle
              ariaLabel="Minimum value"
              value={controller.view.lowerValue}
              ariaMin={controller.minAriaMin}
              ariaMax={controller.minAriaMax}
              leftPercent={controller.view.leftLower}
              isDragging={
                controller.isDragging && controller.draggingHandle === "min"
              }
              onPointerDown={controller.onHandlePointerDown("min")}
              onKeyDown={controller.onMinKeyDown}
            />
            <RangeHandle
              ariaLabel="Maximum value"
              value={controller.view.upperValue}
              ariaMin={controller.maxAriaMin}
              ariaMax={controller.maxAriaMax}
              leftPercent={controller.view.leftUpper}
              isDragging={
                controller.isDragging && controller.draggingHandle === "max"
              }
              onPointerDown={controller.onHandlePointerDown("max")}
              onKeyDown={controller.onMaxKeyDown}
            />
          </div>
        </div>

        <div className={[styles.side, styles.sideRight].join(" ")}>
          <RangeLabels
            mode={controller.mode}
            ariaLabel="Maximum value"
            value={controller.view.upperValue}
            onCommit={controller.commitMax}
          />
        </div>
      </div>

      <div className={styles.hint}>
        Tip: Use <kbd>Tab</kbd> to reach the handles and <kbd>arrow keys</kbd>{" "}
        to adjust.
      </div>
    </div>
  );
};

export default Range;
