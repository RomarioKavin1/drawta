import { describe, expect, it } from 'vitest';
import {
  applySegment,
  canStartStroke,
  completeAnswer,
  fillGaps,
  lineFrame,
  lineIndexAt,
  lineX,
  smoothPath,
  type Drawn,
} from './lineGeometry';

const empty: Drawn = [null, null, null, null, null];
const frame = lineFrame({ width: 320, height: 300 });

describe('line hit test', () => {
  it('x and index are inverse', () => {
    expect(lineIndexAt(frame, 20, lineX(frame, 20, 13))).toBeCloseTo(13);
  });
  it('starts a stroke in the hidden range or just before it', () => {
    const x = lineX(frame, 20, 10);
    expect(canStartStroke(frame, 20, 10, x + 100)).toBe(true);
    expect(canStartStroke(frame, 20, 10, x - 20)).toBe(true);
    expect(canStartStroke(frame, 20, 10, x - 30)).toBe(false);
  });
});

describe('resampling', () => {
  it('gives one value per point passed, however fast the stroke', () => {
    expect(applySegment(empty, { at: 0, value: 0 }, { at: 4, value: 8 })).toEqual([0, 2, 4, 6, 8]);
    expect(applySegment(empty, { at: 4, value: 8 }, { at: 0, value: 0 })).toEqual([0, 2, 4, 6, 8]);
  });
  it('many small pieces equal one long one', () => {
    let d = empty;
    for (let t = 0; t < 4; t += 0.25) {
      d = applySegment(d, { at: t, value: 2 * t }, { at: t + 0.25, value: 2 * t + 0.5 });
    }
    expect(d).toEqual([0, 2, 4, 6, 8]);
  });
  it('redraws only the stretch it passes', () => {
    const d = applySegment([1, 1, 1, 1, 1], { at: 1.5, value: 9 }, { at: 3.2, value: 9 });
    expect(d).toEqual([1, 1, 9, 9, 1]);
  });
  it('a tap sets the nearest point', () => {
    const tap = { at: 1.6, value: 5 };
    expect(applySegment(empty, tap, tap)).toEqual([null, null, 5, null, null]);
  });
  it('stays inside the hidden range', () => {
    const d = applySegment(empty, { at: 3, value: 1 }, { at: 99, value: 1 });
    expect(d).toEqual([null, null, null, 1, 1]);
    expect(applySegment(empty, { at: -3, value: 1 }, { at: 0, value: 1 })[0]).toBe(1);
  });
});

describe('gaps', () => {
  it('joins from the visible line and between strokes, not past the end', () => {
    expect(fillGaps([null, 4, null, 8, null], 0)).toEqual([2, 4, 6, 8, null]);
    expect(completeAnswer([2, null])).toBeNull();
    expect(completeAnswer([2, 0])).toEqual([2, 0]);
  });
});

describe('smoothPath', () => {
  it('passes through every point and does not overshoot', () => {
    const pts = [
      { x: 0, y: 0 },
      { x: 10, y: 50 },
      { x: 20, y: 50 },
      { x: 30, y: 10 },
    ];
    const d = smoothPath(pts);
    for (const p of pts) expect(d).toContain(`${p.x.toFixed(2)},${p.y.toFixed(2)}`);
    const ys = [...d.matchAll(/,(-?[\d.]+)/g)].map((m) => Number(m[1]));
    expect(Math.min(...ys)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...ys)).toBeLessThanOrEqual(50);
  });
  it('handles no points and one point', () => {
    expect(smoothPath([])).toBe('');
    expect(smoothPath([{ x: 1, y: 2 }])).toBe('M1.00,2.00');
  });
});
