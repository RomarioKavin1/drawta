import { useCallback, useState } from 'react';
import type { Size } from './frame';

/** Measures the chart's box (sized by ui.css). Null until it has a size. */
export const useChartSize = () => {
  const [size, setSize] = useState<Size | null>(null);
  const ref = useCallback((el: HTMLElement | null) => {
    if (!el) return undefined;
    const observer = new ResizeObserver(() => {
      const { clientWidth: width, clientHeight: height } = el;
      if (width > 0 && height > 0) {
        setSize((s) => (s && s.width === width && s.height === height ? s : { width, height }));
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return { ref, size };
};
