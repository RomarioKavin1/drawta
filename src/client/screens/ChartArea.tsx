import type { ReactNode } from 'react';
import type { PublicChart } from '../../shared/types';
import type { Size } from '../rounds/frame';
import { useChartSize } from '../rounds/useChartSize';

/** Title and unit; the source ticket only once the chart is fired. */
export const ChartHeader = ({ chart, source }: { chart: PublicChart; source?: boolean }) => (
  <header className="chart-header">
    <h2 className="plate title-plate">{chart.title}</h2>
    <p>
      {chart.unit} {/* Held in place before firing so the row, and the slab under it, never change height. */}
      <span className={source ? 'source' : 'source unrevealed'} aria-hidden={!source}>
        {chart.source}
      </span>
    </p>
  </header>
);

/** A box sized by ui.css; draws its child once the size is known. */
export const ChartBox = ({
  small,
  kiln,
  onTap,
  label,
  children,
}: {
  small?: boolean;
  /** A tap anywhere on the slab, e.g. to finish the pour early. */
  onTap?: (() => void) | undefined;
  label?: string;
  /** True while the round is in the kiln: the slab glows, then cools. */
  kiln?: boolean;
  children: (size: Size) => ReactNode;
}) => {
  const { ref, size } = useChartSize();
  return (
    <div
      ref={ref}
      className={['chart-box', small && 'chart-box-small', kiln && 'kiln'].filter(Boolean).join(' ')}
      onClick={onTap}
      aria-label={label}
    >
      {size && children(size)}
    </div>
  );
};
