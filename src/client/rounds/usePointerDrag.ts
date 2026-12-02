import { useRef, type CSSProperties, type PointerEvent, type SVGProps } from 'react';
import type { Point } from './frame';

type Drag = {
  /** Returns false to ignore the press. */
  onStart: (p: Point) => boolean;
  onMove: (p: Point) => void;
  onEnd?: () => void;
};

// Lives here and not in ui.css: needed for drawing, and must never reach the inline splash.
const style: CSSProperties = { touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none' };

/** Props for a chart SVG that follows one pointer at a time. Game entry only. */
export const usePointerDrag = ({ onStart, onMove, onEnd }: Drag): SVGProps<SVGSVGElement> => {
  const active = useRef<number | null>(null);

  const at = (el: SVGSVGElement, e: { clientX: number; clientY: number }): Point => {
    const box = el.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  };
  const end = (e: PointerEvent<SVGSVGElement>): void => {
    if (active.current !== e.pointerId) return;
    active.current = null;
    onEnd?.();
  };

  return {
    style,
    onPointerDown: (e) => {
      if (active.current !== null || !e.isPrimary || e.button !== 0) return;
      if (!onStart(at(e.currentTarget, e))) return;
      active.current = e.pointerId;
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: (e) => {
      if (active.current !== e.pointerId) return;
      const el = e.currentTarget;
      const steps = e.nativeEvent.getCoalescedEvents?.() ?? [];
      for (const step of steps.length > 0 ? steps : [e.nativeEvent]) onMove(at(el, step));
    },
    onPointerUp: end,
    onPointerCancel: end,
    onLostPointerCapture: end,
  };
};
