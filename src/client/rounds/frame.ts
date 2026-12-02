/** Sizes and positions are CSS pixels: every chart SVG is drawn 1:1. */
export type Size = { width: number; height: number };
export type Point = { x: number; y: number };
/** Edges of the plot area. */
export type Frame = { left: number; right: number; top: number; bottom: number };
export type Range = { yMin: number; yMax: number };

export const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x));

export const yAt = (frame: Frame, range: Range, value: number): number =>
  frame.bottom -
  ((value - range.yMin) / (range.yMax - range.yMin || 1)) * (frame.bottom - frame.top);

/** Value at a y position, kept inside the chart's range. */
export const valueAt = (frame: Frame, range: Range, y: number): number =>
  range.yMin +
  clamp((frame.bottom - y) / (frame.bottom - frame.top), 0, 1) * (range.yMax - range.yMin);

export const midValue = (range: Range): number => (range.yMin + range.yMax) / 2;

const small = new Intl.NumberFormat('en', { maximumSignificantDigits: 3 });
const large = new Intl.NumberFormat('en', { notation: 'compact', maximumSignificantDigits: 3 });
export const formatValue = (v: number): string => (Math.abs(v) < 10_000 ? small : large).format(v);

/** Value change for an arrow key, or null for other keys. Shift and Page keys move ten steps. */
export const keyStep = (key: string, shift: boolean): number | null => {
  const by = shift ? 10 : 1;
  switch (key) {
    case 'ArrowUp':
      return by;
    case 'ArrowDown':
      return -by;
    case 'PageUp':
      return 10;
    case 'PageDown':
      return -10;
    default:
      return null;
  }
};

/** Left and right act as down and up, for sliders where they don't move between points. */
export const sliderStep = (key: string, shift: boolean): number | null =>
  keyStep({ ArrowRight: 'ArrowUp', ArrowLeft: 'ArrowDown' }[key] ?? key, shift);

/** Moves a value by steps of 1% of the range. */
export const nudge = (range: Range, value: number, steps: number): number =>
  clamp(value + (steps * (range.yMax - range.yMin)) / 100, range.yMin, range.yMax);
