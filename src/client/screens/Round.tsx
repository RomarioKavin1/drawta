import type { ReactNode } from 'react';
import type { PublicChart } from '../../shared/types';
import type { Size } from '../rounds/frame';
import { useBarRound } from '../rounds/useBarRound';
import { useChartSize } from '../rounds/useChartSize';
import { useLineRound } from '../rounds/useLineRound';
import { usePieRound } from '../rounds/usePieRound';
import { BarView, LineView, PieLegend, PieView } from '../rounds/views';
import { ChartHeader } from './ChartArea';

type RoundProps = {
  chart: PublicChart;
  locking: boolean;
  /** Why the last lock failed. */
  message: string | null;
  onLock: (answer: number[]) => void;
};
type PlayProps = RoundProps & {
  /** Null until the chart box is measured. */
  size: Size | null;
  boxRef: (el: HTMLElement | null) => (() => void) | undefined;
};
type FrameProps = PlayProps & {
  hint: string;
  answer: number[] | null;
  onReset: () => void;
  children: ReactNode;
  legend?: ReactNode;
};

const UNMEASURED: Size = { width: 320, height: 320 };

/** Header, chart box and the Reset / Lock bar around any kind of round. */
const RoundFrame = ({ chart, locking, message, onLock, boxRef, hint, answer, onReset, children, legend }: FrameProps) => (
  <section className="round">
    <ChartHeader chart={chart} />
    <div ref={boxRef} className="chart-box">
      {children}
    </div>
    {legend}
    <p className="hint" role="status">
      {message ?? hint}
    </p>
    <footer className="bar">
      <button type="button" disabled={locking} onClick={onReset}>
        Reset
      </button>
      <button
        type="button"
        disabled={locking || answer === null}
        onClick={() => {
          if (answer) onLock(answer);
        }}
      >
        {locking ? 'Locking…' : 'Lock'}
      </button>
    </footer>
  </section>
);

const LineRound = (props: PlayProps) => {
  const { chart, size } = props;
  const round = useLineRound(chart, size ?? UNMEASURED);
  return (
    <RoundFrame {...props} hint="Draw the rest of the line, to the right edge." answer={round.answer} onReset={round.reset}>
      {size && (
        <LineView chart={chart} size={size} values={round.values} cursor={round.cursor} svgProps={round.svgProps} />
      )}
    </RoundFrame>
  );
};

const BarRound = (props: PlayProps) => {
  const { chart, size } = props;
  const round = useBarRound(chart, size ?? UNMEASURED);
  return (
    <RoundFrame {...props} hint="Drag the top of every missing bar." answer={round.answer} onReset={round.reset}>
      {size && (
        <BarView
          chart={chart}
          size={size}
          values={round.values}
          svgProps={round.svgProps}
          handleProps={round.handleProps}
        />
      )}
    </RoundFrame>
  );
};

const PieRound = (props: PlayProps) => {
  const { chart, size } = props;
  const round = usePieRound(chart, size ?? UNMEASURED);
  return (
    <RoundFrame
      {...props}
      hint="Drag the handles to size the slices."
      answer={round.answer}
      onReset={round.reset}
      legend={<PieLegend chart={chart} values={round.values} />}
    >
      {size && (
        <PieView
          chart={chart}
          size={size}
          values={round.values}
          svgProps={round.svgProps}
          handleProps={round.handleProps}
        />
      )}
    </RoundFrame>
  );
};

export const Round = (props: RoundProps) => {
  const { ref, size } = useChartSize();
  const play = { ...props, size, boxRef: ref };
  switch (props.chart.kind) {
    case 'line':
      return <LineRound {...play} />;
    case 'bar':
      return <BarRound {...play} />;
    case 'pie':
      return <PieRound {...play} />;
  }
};
