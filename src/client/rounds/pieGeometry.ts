import { clamp, type Point, type Size } from './frame';

/** Positions round the pie are whole tenths of a percent, so shares always add up exactly. */
export const FULL = 1000;
const HIT = 24;

export type PieFrame = { cx: number; cy: number; r: number };

export const pieFrame = ({ width, height }: Size): PieFrame => ({
  cx: width / 2,
  cy: height / 2,
  r: Math.max(20, Math.min(width, height) / 2 - 24),
});

/** Dividers between n slices, clockwise from the top. The top itself is fixed. */
export const equalDividers = (n: number): number[] =>
  Array.from({ length: Math.max(0, n - 1) }, (_, i) => Math.round((FULL * (i + 1)) / n));

/** Slice sizes in percent. */
export const sharesOf = (dividers: readonly number[]): number[] =>
  [...dividers, FULL].map((d, i) => (d - (dividers[i - 1] ?? 0)) / 10);

/** Moves one divider, stopping at its neighbours. */
export const moveDivider = (dividers: readonly number[], i: number, to: number): number[] => {
  const lo = dividers[i - 1] ?? 0;
  const hi = dividers[i + 1] ?? FULL;
  return dividers.map((d, k) => (k === i ? clamp(Math.round(to), lo, hi) : d));
};

export const pointAt = ({ cx, cy, r }: PieFrame, position: number, scale = 1): Point => {
  const a = (position / FULL) * 2 * Math.PI;
  return { x: cx + Math.sin(a) * r * scale, y: cy - Math.cos(a) * r * scale };
};

export const positionAt = ({ cx, cy }: PieFrame, p: Point): number => {
  const a = Math.atan2(p.x - cx, cy - p.y) / (2 * Math.PI);
  return (a < 0 ? a + 1 : a) * FULL;
};

/** Shortest signed way from one position to another; clockwise is positive. */
export const turn = (from: number, to: number): number => {
  const d = (((to - from) % FULL) + FULL) % FULL;
  return d > FULL / 2 ? d - FULL : d;
};

const distanceToSpoke = (frame: PieFrame, position: number, p: Point): number => {
  const a = pointAt(frame, position, 0.25);
  const b = pointAt(frame, position);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy), 0, 1);
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
};

/** Dividers under the pointer: the nearest one and any lying exactly on it. */
export const hitDividers = (frame: PieFrame, dividers: readonly number[], p: Point): number[] => {
  let best = HIT;
  let at: number | null = null;
  for (const d of dividers) {
    const distance = distanceToSpoke(frame, d, p);
    if (distance < best) {
      best = distance;
      at = d;
    }
  }
  if (at === null) return [];
  const found = at % FULL;
  return dividers.flatMap((d, i) => (d % FULL === found ? [i] : []));
};

/** Of several dividers on one spot, the one free to move in the given direction. */
export const pickDivider = (
  dividers: readonly number[],
  candidates: readonly number[],
  direction: number
): number | undefined =>
  candidates.find((i) => {
    const d = dividers[i] ?? 0;
    return direction > 0 ? (dividers[i + 1] ?? FULL) > d : (dividers[i - 1] ?? 0) < d;
  });

/** Start and end position of each share. */
export const arcs = (shares: readonly number[]): { from: number; to: number }[] => {
  let from = 0;
  return shares.map((s) => {
    const arc = { from, to: from + s * 10 };
    from = arc.to;
    return arc;
  });
};

/** Outline of a slice. A full slice is a circle, an empty one is nothing. */
export const slicePath = (frame: PieFrame, from: number, to: number): string => {
  const size = to - from;
  if (size <= 0) return '';
  const { cx, cy, r } = frame;
  if (size >= FULL - 0.01) {
    return `M${cx},${cy - r}A${r},${r} 0 1 1 ${cx},${cy + r}A${r},${r} 0 1 1 ${cx},${cy - r}Z`;
  }
  const a = pointAt(frame, from);
  const b = pointAt(frame, to);
  const large = size > FULL / 2 ? 1 : 0;
  return `M${cx},${cy}L${a.x.toFixed(2)},${a.y.toFixed(2)}A${r},${r} 0 ${large} 1 ${b.x.toFixed(2)},${b.y.toFixed(2)}Z`;
};
