export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function normalStepForAxis(min: number, max: number): number {
  // If the axis uses integers (like 1..100), prefer step=1.
  // Otherwise use 2 decimal places (e.g. currency with cents).
  const minIsInt = Number.isInteger(min);
  const maxIsInt = Number.isInteger(max);
  return minIsInt && maxIsInt ? 1 : 0.01;
}

export function snapToStep(value: number, step: number): number {
  if (step <= 0) return value;
  return Math.round(value / step) * step;
}

export function nearestDiscreteIndex(ratio: number, count: number): number {
  if (count <= 1) return 0;
  const r = clamp(ratio, 0, 1);
  return Math.round(r * (count - 1));
}

