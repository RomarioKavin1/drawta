import { useEffect, useRef, useState } from 'react';

const prefersReducedMotion = (): boolean =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export type Ease = (x: number) => number;
export const easeOut: Ease = (x) => 1 - (1 - x) ** 3;
/** A damped clay spring: overshoots by about 15%, dips once, lands exactly on 1. */
export const springEase: Ease = (x) => (x >= 1 ? 1 : 1 - Math.exp(-6 * x) * Math.cos(9 * x) * (1 - x ** 4));

/** Goes 0 to 1 once after mount (eased). Starts at 1 for reduced motion. */
export const useTween = (durationMs: number, delayMs: number, ease: Ease = easeOut): number => {
  const [reduced] = useState(prefersReducedMotion);
  const [t, setT] = useState(reduced ? 1 : 0);
  useEffect(() => {
    if (reduced) return undefined;
    let frame = 0;
    let start: number | null = null;
    const tick = (now: number): void => {
      start ??= now;
      const x = Math.min(1, Math.max(0, (now - start - delayMs) / durationMs));
      setT(x >= 1 ? 1 : ease(x));
      if (x < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [reduced, durationMs, delayMs, ease]);
  return t;
};

/**
 * Follows `target` with the clay spring whenever it changes (same length arrays).
 * Reduced motion jumps straight to it.
 */
export const useMorph = (target: readonly number[], durationMs: number): number[] => {
  const [reduced] = useState(prefersReducedMotion);
  const [shown, setShown] = useState<number[]>(() => [...target]);
  const current = useRef<number[]>([...target]);
  const key = target.join(',');
  useEffect(() => {
    const goal = key.split(',').map(Number);
    if (reduced) {
      current.current = goal;
      return undefined;
    }
    const from = current.current;
    let frame = 0;
    let start: number | null = null;
    const tick = (now: number): void => {
      start ??= now;
      const x = Math.min(1, (now - start) / durationMs);
      const next = lerp(from, goal, springEase(x));
      current.current = next;
      setShown(next);
      if (x < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [key, reduced, durationMs]);
  return reduced ? [...target] : shown;
};

/** Keeps a springing value drawable: inside the axis, and pie shares non-negative and summing to 100. */
export const settle = (kind: 'line' | 'bar' | 'pie', values: number[], yMin: number, yMax: number): number[] => {
  if (kind !== 'pie') return values.map((v) => Math.min(yMax, Math.max(yMin, v)));
  const pos = values.map((v) => Math.max(0, v));
  const sum = pos.reduce((s, v) => s + v, 0) || 1;
  return pos.map((v) => (v * 100) / sum);
};

export const lerp = (from: readonly number[], to: readonly number[], t: number): number[] =>
  to.map((v, i) => (t >= 1 ? v : (from[i] ?? v) + (v - (from[i] ?? v)) * t));
