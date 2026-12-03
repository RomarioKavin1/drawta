import type { Frame, Size } from './frame';

// Presses land within 20 px of a bar centre (hitBar), so a 32 px band still takes a thumb.
export const MIN_HIT = 32;
const MIN_VISIBLE = 8;

export const barFrame = ({ width, height }: Size): Frame => ({
  // A gutter for the y axis only where hidden bars still get a thumb's width.
  left: width >= 420 ? 40 : 8,
  right: width - (width >= 420 ? 12 : 8),
  top: 30,
  bottom: height - 86,
});

/** Horizontal band of one bar, gaps included. */
export type Band = { x: number; width: number };

/**
 * Equal bands when all are wide enough for a thumb. Otherwise hidden bars take 32 px
 * each, and visible bars share the rest down to 8 px.
 */
export const barBands = (frame: Frame, count: number, hidden: readonly number[]): Band[] => {
  const total = frame.right - frame.left;
  const equal = total / count;
  const visible = count - hidden.length;
  const hit =
    equal < MIN_HIT && visible > 0 && hidden.length > 0
      ? Math.max(equal, Math.min(MIN_HIT, (total - visible * MIN_VISIBLE) / hidden.length))
      : equal;
  const rest = visible > 0 ? (total - hit * hidden.length) / visible : 0;
  let x = frame.left;
  return Array.from({ length: count }, (_, i) => {
    const band = { x, width: hidden.includes(i) ? hit : rest };
    x += band.width;
    return band;
  });
};

/** Position in `hidden` of the bar under x, or null. Near misses within 20 px of a centre count. */
export const hitBar = (bands: readonly Band[], hidden: readonly number[], x: number): number | null => {
  let best: number | null = null;
  let bestDistance = Infinity;
  hidden.forEach((index, k) => {
    const band = bands[index];
    if (!band) return;
    const distance = Math.abs(x - (band.x + band.width / 2));
    if (distance <= Math.max(band.width, MIN_HIT) / 2 && distance < bestDistance) {
      best = k;
      bestDistance = distance;
    }
  });
  return best;
};
