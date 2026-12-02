import { useMemo, useRef, useState, type KeyboardEvent, type SVGProps } from 'react';
import type { PublicChart } from '../../shared/types';
import { barBands, barFrame, hitBar } from './barGeometry';
import { formatValue, midValue, nudge, sliderStep, valueAt, type Size } from './frame';
import { completeAnswer, type Drawn } from './lineGeometry';
import { usePointerDrag } from './usePointerDrag';

/** Drag each hidden bar's top. Keys on a focused bar: arrows change it, Enter keeps it. */
export const useBarRound = (chart: PublicChart, size: Size) => {
  const { hidden, labels } = chart;
  const frame = useMemo(() => barFrame(size), [size]);
  const bands = useMemo(() => barBands(frame, labels.length, hidden), [frame, labels, hidden]);

  const [values, setValues] = useState<Drawn>(() => hidden.map(() => null));
  const grabbed = useRef<number | null>(null);

  const set = (k: number, value: number): void =>
    setValues((all) => all.map((v, i) => (i === k ? value : v)));

  const svgProps = usePointerDrag({
    onStart: (p) => {
      const k = hitBar(bands, hidden, p.x);
      if (k === null) return false;
      grabbed.current = k;
      set(k, valueAt(frame, chart, p.y));
      return true;
    },
    onMove: (p) => {
      if (grabbed.current !== null) set(grabbed.current, valueAt(frame, chart, p.y));
    },
    onEnd: () => {
      grabbed.current = null;
    },
  });

  /** Props for the focusable element of hidden bar k. */
  const handleProps = (k: number): SVGProps<SVGRectElement> => {
    const own = values[k] ?? null;
    const value = own ?? midValue(chart);
    return {
      role: 'slider',
      tabIndex: 0,
      onKeyDown: (e: KeyboardEvent): void => {
        const steps = sliderStep(e.key, e.shiftKey);
        if (steps !== null) set(k, nudge(chart, value, steps));
        else if (e.key === 'Enter' || e.key === ' ') set(k, value);
        else return;
        e.preventDefault();
      },
      'aria-label': labels[hidden[k] ?? -1] ?? '',
      'aria-orientation': 'vertical',
      'aria-valuemin': chart.yMin,
      'aria-valuemax': chart.yMax,
      'aria-valuenow': value,
      'aria-valuetext': own === null ? 'Not set' : `${formatValue(value)} ${chart.unit}`,
    };
  };

  const answer = useMemo(() => completeAnswer(values), [values]);
  const reset = (): void => setValues(hidden.map(() => null));

  return { values, answer, svgProps, handleProps, reset };
};
