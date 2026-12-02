import { clamp, type Frame, type Point, type Size } from './frame';

export const lineFrame = ({ width, height }: Size): Frame => ({
  left: 12,
  right: width - 20,
  top: 16,
  bottom: height - 24,
});

/** How far left of the first hidden point a stroke may start. */
const START_SLACK = 24;

export const lineX = (frame: Frame, count: number, index: number): number =>
  frame.left + (index / Math.max(1, count - 1)) * (frame.right - frame.left);

/** Fractional chart index at an x position. */
export const lineIndexAt = (frame: Frame, count: number, x: number): number =>
  ((x - frame.left) / (frame.right - frame.left)) * Math.max(1, count - 1);

export const canStartStroke = (frame: Frame, count: number, firstHidden: number, x: number): boolean =>
  x >= lineX(frame, count, firstHidden) - START_SLACK;

/** A point of a stroke: `at` is a fractional position in the hidden list. */
export type StrokePoint = { at: number; value: number };
export type Drawn = readonly (number | null)[];

/**
 * Resamples one straight piece of a stroke: every hidden position it passes gets the
 * stroke's value there. The last piece drawn wins, so any stretch can be redrawn.
 */
export const applySegment = (drawn: Drawn, from: StrokePoint, to: StrokePoint): (number | null)[] => {
  const last = drawn.length - 1;
  const a = clamp(from.at, 0, last);
  const b = clamp(to.at, 0, last);
  const out = [...drawn];
  for (let i = Math.ceil(Math.min(a, b)); i <= Math.floor(Math.max(a, b)); i++) {
    out[i] = a === b ? to.value : from.value + ((i - a) / (b - a)) * (to.value - from.value);
  }
  const near = Math.round(b);
  out[near] ??= to.value;
  return out;
};

/** Joins gaps with straight lines, starting from the last visible value. The undrawn end stays null. */
export const fillGaps = (drawn: Drawn, anchor: number): (number | null)[] => {
  const out = [...drawn];
  let prev = -1;
  let prevValue = anchor;
  drawn.forEach((v, i) => {
    if (v === null) return;
    for (let k = prev + 1; k < i; k++) {
      out[k] = prevValue + ((k - prev) / (i - prev)) * (v - prevValue);
    }
    prev = i;
    prevValue = v;
  });
  return out;
};

/** The finished answer, or null while some of it is missing. */
export const completeAnswer = (values: Drawn): number[] | null => {
  const out = values.filter((v) => v !== null);
  return out.length === values.length ? out : null;
};

/** Smooth path through every point that never overshoots them (monotone cubic). */
export const smoothPath = (pts: readonly Point[]): string => {
  const first = pts[0];
  if (!first) return '';
  const n = pts.length;
  const slope = (i: number): number => {
    const p = pts[i];
    const q = pts[i + 1];
    return p && q && q.x !== p.x ? (q.y - p.y) / (q.x - p.x) : 0;
  };
  const tangent = (i: number): number => {
    if (i === 0) return slope(0);
    if (i === n - 1) return slope(n - 2);
    const a = slope(i - 1);
    const b = slope(i);
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  };
  const f = (x: number): string => x.toFixed(2);
  let d = `M${f(first.x)},${f(first.y)}`;
  for (let i = 0; i < n - 1; i++) {
    const p = pts[i];
    const q = pts[i + 1];
    if (!p || !q) continue;
    const h = (q.x - p.x) / 3;
    const c1 = `${f(p.x + h)},${f(p.y + h * tangent(i))}`;
    const c2 = `${f(q.x - h)},${f(q.y - h * tangent(i + 1))}`;
    d += `C${c1} ${c2} ${f(q.x)},${f(q.y)}`;
  }
  return d;
};
