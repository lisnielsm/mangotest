import {
  clamp,
  nearestDiscreteIndex,
  normalStepForAxis,
  snapToStep,
} from "@/lib/rangeMath";

describe("rangeMath", () => {
  describe("clamp", () => {
    it("returns value when inside bounds", () => {
      expect(clamp(5, 0, 10)).toBe(5);
    });

    it("clamps below min", () => {
      expect(clamp(-1, 0, 10)).toBe(0);
    });

    it("clamps above max", () => {
      expect(clamp(11, 0, 10)).toBe(10);
    });
  });

  describe("normalStepForAxis", () => {
    it("uses step 1 for integer axes", () => {
      expect(normalStepForAxis(1, 100)).toBe(1);
      expect(normalStepForAxis(0, 10)).toBe(1);
    });

    it("uses step 0.01 when axis is non-integer", () => {
      expect(normalStepForAxis(0, 10.5)).toBe(0.01);
      expect(normalStepForAxis(1.99, 70.99)).toBe(0.01);
    });
  });

  describe("snapToStep", () => {
    it("returns original value for non-positive step", () => {
      expect(snapToStep(1.23, 0)).toBe(1.23);
      expect(snapToStep(1.23, -1)).toBe(1.23);
    });

    it("snaps to nearest step", () => {
      expect(snapToStep(1.49, 1)).toBe(1);
      expect(snapToStep(1.5, 1)).toBe(2);
      expect(snapToStep(1.51, 1)).toBe(2);
    });

    it("snaps with decimals", () => {
      // 1.234 rounded to 2 decimals → 1.23
      expect(snapToStep(1.234, 0.01)).toBe(1.23);
      // 1.235 rounds to 1.24
      expect(snapToStep(1.235, 0.01)).toBe(1.24);
    });
  });

  describe("nearestDiscreteIndex", () => {
    it("returns 0 when count <= 1", () => {
      expect(nearestDiscreteIndex(0.7, 0)).toBe(0);
      expect(nearestDiscreteIndex(0.7, 1)).toBe(0);
    });

    it("clamps ratio to [0..1] and maps to nearest index", () => {
      expect(nearestDiscreteIndex(-1, 6)).toBe(0);
      expect(nearestDiscreteIndex(0, 6)).toBe(0);
      expect(nearestDiscreteIndex(0.2, 6)).toBe(1);
      expect(nearestDiscreteIndex(0.5, 6)).toBe(3);
      expect(nearestDiscreteIndex(1, 6)).toBe(5);
      expect(nearestDiscreteIndex(2, 6)).toBe(5);
    });
  });
});

