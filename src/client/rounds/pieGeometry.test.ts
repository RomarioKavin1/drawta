import { describe, expect, it } from 'vitest';
import {
  FULL,
  equalDividers,
  hitDividers,
  moveDivider,
  pickDivider,
  pieFrame,
  pointAt,
  positionAt,
  sharesOf,
  slicePath,
  turn,
} from './pieGeometry';

const frame = pieFrame({ width: 320, height: 300 });
const sum = (a: number[]): number => a.reduce((s, x) => s + x, 0);

describe('pie invariants', () => {
  it.each([4, 5, 6])('%i equal slices sum to 100', (n) => {
    const shares = sharesOf(equalDividers(n));
    expect(shares).toHaveLength(n);
    expect(sum(shares)).toBeCloseTo(100, 9);
  });
  it('holds after any sequence of moves: sum 100, nothing below 0', () => {
    let d = equalDividers(6);
    let seed = 7;
    const rnd = (): number => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 2000; k++) {
      d = moveDivider(d, Math.floor(rnd() * 5), rnd() * 3000 - 1000);
      const shares = sharesOf(d);
      expect(sum(shares)).toBeCloseTo(100, 9);
      expect(Math.min(...shares)).toBeGreaterThanOrEqual(0);
    }
  });
  it('a divider stops at its neighbours, down to an empty slice', () => {
    const d = moveDivider([250, 500, 750], 1, 900);
    expect(d).toEqual([250, 750, 750]);
    expect(sharesOf(d)).toEqual([25, 50, 0, 25]);
  });
});

describe('pie hit test', () => {
  it('position and point are inverse', () => {
    for (const p of [0, 130, 500, 990]) expect(positionAt(frame, pointAt(frame, p))).toBeCloseTo(p);
  });
  it('finds a divider at its rim handle and along its spoke', () => {
    const d = [250, 500, 750];
    const rim = pointAt(frame, 500);
    expect(hitDividers(frame, d, rim)).toEqual([1]);
    expect(hitDividers(frame, d, { x: rim.x + 20, y: rim.y })).toEqual([1]);
    expect(hitDividers(frame, d, pointAt(frame, 500, 0.6))).toEqual([1]);
    expect(hitDividers(frame, d, pointAt(frame, 125))).toEqual([]);
  });
  it('picks the stacked divider that can move that way', () => {
    const d = [400, 400, 400];
    const hit = hitDividers(frame, d, pointAt(frame, 400));
    expect(hit).toEqual([0, 1, 2]);
    expect(pickDivider(d, hit, 1)).toBe(2);
    expect(pickDivider(d, hit, -1)).toBe(0);
  });
  it('works at the top, where 0 and 100% meet', () => {
    const d = [0, 400, FULL];
    const hit = hitDividers(frame, d, pointAt(frame, 0));
    expect(hit).toEqual([0, 2]);
    expect(pickDivider(d, hit, 1)).toBe(0);
    expect(pickDivider(d, hit, -1)).toBe(2);
  });
  it('turns the short way across the top', () => {
    expect(turn(990, 10)).toBe(20);
    expect(turn(10, 990)).toBe(-20);
  });
  it('draws nothing for an empty slice and a circle for a full one', () => {
    expect(slicePath(frame, 100, 100)).toBe('');
    expect(slicePath(frame, 0, FULL)).not.toContain('L');
  });
});
