import { useEffect, useState } from 'react';

const prefersReducedMotion = (): boolean =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Goes 0 to 1 once after mount (eased). Starts at 1 for reduced motion. */
export const useTween = (durationMs: number, delayMs: number): number => {
  const [reduced] = useState(prefersReducedMotion);
  const [t, setT] = useState(reduced ? 1 : 0);
  useEffect(() => {
    if (reduced) return undefined;
    let frame = 0;
    let start: number | null = null;
    const tick = (now: number): void => {
      start ??= now;
      const x = Math.min(1, Math.max(0, (now - start - delayMs) / durationMs));
      setT(1 - (1 - x) ** 3);
      if (x < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [reduced, durationMs, delayMs]);
  return t;
};

export const lerp = (from: readonly number[], to: readonly number[], t: number): number[] =>
  to.map((v, i) => (t >= 1 ? v : (from[i] ?? v) + (v - (from[i] ?? v)) * t));
