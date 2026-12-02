import { useMemo, useRef, useState, type KeyboardEvent, type SVGProps } from 'react';
import type { PublicChart } from '../../shared/types';
import { sliderStep, type Size } from './frame';
import {
  equalDividers,
  hitDividers,
  moveDivider,
  pickDivider,
  pieFrame,
  positionAt,
  sharesOf,
  turn,
} from './pieGeometry';
import { usePointerDrag } from './usePointerDrag';

type Grab = {
  candidates: number[];
  /** Null while several stacked dividers could be meant. */
  picked: number | null;
  /** Pointer position round the pie, and how far it has turned since the press. */
  pointer: number;
  travelled: number;
  /** Where the picked divider was. */
  from: number;
};

/** Movement (tenths of a percent) before a stack of dividers decides which one moves. */
const DECIDE = 4;

/** Drag the dividers. Keys on a focused divider: arrows move it. Shares always sum to 100. */
export const usePieRound = (chart: PublicChart, size: Size) => {
  const { labels } = chart;
  const frame = useMemo(() => pieFrame(size), [size]);
  const [dividers, setDividers] = useState(() => equalDividers(labels.length));
  const [touched, setTouched] = useState(false);
  const grab = useRef<Grab | null>(null);
  const shares = useMemo(() => sharesOf(dividers), [dividers]);

  const move = (i: number, to: number): void => {
    setDividers((d) => moveDivider(d, i, to));
    setTouched(true);
  };

  const svgProps = usePointerDrag({
    onStart: (p) => {
      const candidates = hitDividers(frame, dividers, p);
      if (candidates.length === 0) return false;
      const only = candidates.length === 1 ? (candidates[0] ?? null) : null;
      grab.current = {
        candidates,
        picked: only,
        pointer: positionAt(frame, p),
        travelled: 0,
        from: only === null ? 0 : (dividers[only] ?? 0),
      };
      return true;
    },
    onMove: (p) => {
      const g = grab.current;
      if (!g) return;
      const pointer = positionAt(frame, p);
      g.travelled += turn(g.pointer, pointer);
      g.pointer = pointer;
      if (g.picked === null) {
        if (Math.abs(g.travelled) < DECIDE) return;
        const i = pickDivider(dividers, g.candidates, g.travelled);
        if (i === undefined) return;
        g.picked = i;
        g.from = dividers[i] ?? 0;
      }
      move(g.picked, g.from + g.travelled);
    },
    onEnd: () => {
      grab.current = null;
    },
  });

  /** Props for the focusable handle of divider i. */
  const handleProps = (i: number): SVGProps<SVGCircleElement> => {
    const position = dividers[i] ?? 0;
    const side = (k: number): string => `${labels[k] ?? ''} ${(shares[k] ?? 0).toFixed(1)}%`;
    return {
      role: 'slider',
      tabIndex: 0,
      onKeyDown: (e: KeyboardEvent): void => {
        const steps = sliderStep(e.key, e.shiftKey);
        if (steps === null) return;
        e.preventDefault();
        move(i, position + steps * 10);
      },
      'aria-label': `Divider between ${labels[i] ?? ''} and ${labels[i + 1] ?? ''}`,
      'aria-valuemin': 0,
      'aria-valuemax': 100,
      'aria-valuenow': position / 10,
      'aria-valuetext': `${side(i)}, ${side(i + 1)}`,
    };
  };

  const reset = (): void => {
    setDividers(equalDividers(labels.length));
    setTouched(false);
  };

  return { values: shares, answer: touched ? shares : null, svgProps, handleProps, reset };
};
