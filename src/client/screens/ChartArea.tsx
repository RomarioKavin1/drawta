import type { ReactNode } from 'react';
import type { PublicChart } from '../../shared/types';
import type { Size } from '../rounds/frame';
import { useChartSize } from '../rounds/useChartSize';

export const ChartHeader = ({ chart }: { chart: PublicChart }) => (
  <header className="chart-header">
    <h2 className="plate title-plate">{chart.title}</h2>
    <p>
      {chart.unit} <span className="source">· {chart.source}</span>
    </p>
  </header>
);

/** A box sized by ui.css; draws its child once the size is known. */
export const ChartBox = ({ small, children }: { small?: boolean; children: (size: Size) => ReactNode }) => {
  const { ref, size } = useChartSize();
  return (
    <div ref={ref} className={small ? 'chart-box chart-box-small' : 'chart-box'}>
      {size && children(size)}
    </div>
  );
};
