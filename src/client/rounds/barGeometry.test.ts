import { describe, expect, it } from 'vitest';
import { barBands, barFrame, hitBar, type Band } from './barGeometry';

const hidden = [1, 3, 5, 6, 8, 11];
const centre = (b: Band | undefined): number => (b ? b.x + b.width / 2 : NaN);
const bandsAt = (width: number): Band[] => barBands(barFrame({ width, height: 300 }), 12, hidden);

describe('bar layout', () => {
  it.each([304, 320, 375, 900])('fills the plot without overlap at %i px', (width) => {
    const frame = barFrame({ width, height: 300 });
    let x = frame.left;
    for (const b of bandsAt(width)) {
      expect(b.x).toBeCloseTo(x);
      expect(b.width).toBeGreaterThanOrEqual(8);
      x += b.width;
    }
    expect(x).toBeCloseTo(frame.right);
  });
  it.each([304, 320, 375, 900])(
    'gives every hidden bar at least 32 px at %i px (presses reach 20 px either side)',
    (width) => {
      const bands = bandsAt(width);
      for (const i of hidden) expect(bands[i]?.width).toBeGreaterThanOrEqual(32);
    }
  );
  it('is equal when there is room', () => {
    expect(new Set(bandsAt(900).map((b) => b.width.toFixed(6))).size).toBe(1);
  });
});

describe('bar hit test', () => {
  it('finds each hidden bar at its centre', () => {
    const bands = bandsAt(320);
    hidden.forEach((i, k) => expect(hitBar(bands, hidden, centre(bands[i]))).toBe(k));
  });
  it('ignores a visible bar away from hidden ones', () => {
    const bands = bandsAt(900);
    expect(hitBar(bands, hidden, centre(bands[0]))).toBeNull();
  });
});
