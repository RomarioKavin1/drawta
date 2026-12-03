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
    <p className={message ? 'hint error' : 'hint'} role="status">
      {message ?? hint}
    </p>
    <footer className="actions">
      <button type="button" disabled={locking} onClick={onReset}>
        Start over
      </button>
      <button
        type="button"
        className="primary"
        disabled={locking || answer === null}
        onClick={() => {
          if (answer) onLock(answer);
        }}
      >
        {locking ? 'Firing…' : 'Fire it'}
      </button>
    </footer>
  </section>
);

const LineRound = (props: PlayProps) => {
  const { chart, size } = props;
  const round = useLineRound(chart, size ?? UNMEASURED);
  return (
    <RoundFrame {...props} hint="Draw the rest of the line, all the way to the right." answer={round.answer} onReset={round.reset}>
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
    <RoundFrame {...props} hint="Drag each empty bar to where you think it is." answer={round.answer} onReset={round.reset}>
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
      hint="Drag the pegs on the edge to size the slices."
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
