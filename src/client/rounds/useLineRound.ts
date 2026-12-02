import { useMemo, useRef, useState, type KeyboardEvent, type SVGProps } from 'react';
import type { PublicChart } from '../../shared/types';
import { clamp, formatValue, keyStep, midValue, nudge, valueAt, type Point, type Size } from './frame';
import {
  applySegment,
  canStartStroke,
  completeAnswer,
  fillGaps,
  lineFrame,
  lineIndexAt,
  type Drawn,
  type StrokePoint,
} from './lineGeometry';
import { usePointerDrag } from './usePointerDrag';

/** Draw the hidden stretch. Keys: Left/Right pick a point, Up/Down change it, Enter keeps it. */
export const useLineRound = (chart: PublicChart, size: Size) => {
  const { hidden, labels } = chart;
  const first = hidden[0] ?? 0;
  const last = hidden.length - 1;
  const anchor = chart.values[first - 1] ?? midValue(chart);
  const frame = useMemo(() => lineFrame(size), [size]);

  const [drawn, setDrawn] = useState<Drawn>(() => hidden.map(() => null));
  const [cursor, setCursor] = useState(0);
  const stroke = useRef<StrokePoint | null>(null);

  const values = useMemo(() => fillGaps(drawn, anchor), [drawn, anchor]);
  const answer = useMemo(() => completeAnswer(values), [values]);
  const before = values.slice(0, cursor).filter((v) => v !== null);
  const cursorValue = values[cursor] ?? before[before.length - 1] ?? anchor;

  const strokePoint = (p: Point): StrokePoint => ({
    at: clamp(lineIndexAt(frame, labels.length, p.x) - first, 0, last),
    value: valueAt(frame, chart, p.y),
  });
  const extend = (to: StrokePoint): void => {
    const from = stroke.current ?? to;
    stroke.current = to;
    setDrawn((d) => applySegment(d, from, to));
    setCursor(Math.round(to.at));
  };

  const drag = usePointerDrag({
    onStart: (p) => {
      if (!canStartStroke(frame, labels.length, first, p.x)) return false;
      stroke.current = null;
      extend(strokePoint(p));
      return true;
    },
    onMove: (p) => extend(strokePoint(p)),
  });

  const onKeyDown = (e: KeyboardEvent): void => {
    const set = (value: number): void =>
      setDrawn((d) => d.map((v, i) => (i === cursor ? value : v)));
    const steps = keyStep(e.key, e.shiftKey);
    if (steps !== null) set(nudge(chart, cursorValue, steps));
    else if (e.key === 'ArrowLeft') setCursor(Math.max(0, cursor - 1));
    else if (e.key === 'ArrowRight') setCursor(Math.min(last, cursor + 1));
    else if (e.key === 'Home') setCursor(0);
    else if (e.key === 'End') setCursor(last);
    else if (e.key === 'Enter' || e.key === ' ') set(cursorValue);
    else return;
    e.preventDefault();
  };

  const svgProps: SVGProps<SVGSVGElement> = {
    ...drag,
    role: 'slider',
    tabIndex: 0,
    onKeyDown,
    'aria-label': `${chart.title}. Left and right pick a point, up and down change it.`,
    'aria-valuemin': chart.yMin,
    'aria-valuemax': chart.yMax,
    'aria-valuenow': cursorValue,
    'aria-valuetext': `${labels[first + cursor] ?? ''}: ${formatValue(cursorValue)} ${chart.unit}`,
  };

  const reset = (): void => {
    setDrawn(hidden.map(() => null));
    setCursor(0);
  };

  return { values, answer, cursor, svgProps, reset };
};
