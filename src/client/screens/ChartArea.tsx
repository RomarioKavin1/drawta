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
export const ChartBox = ({
  small,
  kiln,
  children,
}: {
  small?: boolean;
  /** True while the round is in the kiln: the slab glows, then cools. */
  kiln?: boolean;
  children: (size: Size) => ReactNode;
}) => {
  const { ref, size } = useChartSize();
  return (
    <div ref={ref} className={['chart-box', small && 'chart-box-small', kiln && 'kiln'].filter(Boolean).join(' ')}>
      {size && children(size)}
    </div>
  );
};
