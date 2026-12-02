import { describe, expect, it } from 'vitest';
import { keyStep, nudge, sliderStep, valueAt, yAt } from './frame';

const frame = { left: 10, right: 310, top: 10, bottom: 210 };
const range = { yMin: -20, yMax: 80 };

describe('frame', () => {
  it('y and value are inverse, and values stay in range', () => {
    for (const v of [-20, 0, 33, 80]) {
      expect(valueAt(frame, range, yAt(frame, range, v))).toBeCloseTo(v);
    }
    expect(valueAt(frame, range, -500)).toBe(80);
    expect(valueAt(frame, range, 5000)).toBe(-20);
  });
  it('keys move by 1% or 10% and stop at the edges', () => {
    expect(keyStep('ArrowUp', false)).toBe(1);
    expect(keyStep('ArrowDown', true)).toBe(-10);
    expect(keyStep('ArrowLeft', false)).toBeNull();
    expect(sliderStep('ArrowLeft', false)).toBe(-1);
    expect(nudge(range, 0, 10)).toBe(10);
    expect(nudge(range, 79, 10)).toBe(80);
  });
});
