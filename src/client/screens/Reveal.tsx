import type { PublicChart, RoundResult } from '../../shared/types';
import { lerp, useTween } from '../lib/useTween';
import { PieLegend, StaticView } from '../rounds/views';
import { ChartBox, ChartHeader } from './ChartArea';

const CROWD_NOTE: Record<RoundResult['round'], string> = {
  line: 'The dotted line is the average of',
  bar: 'The dotted marks are the average of',
  pie: 'The last column is the average of',
};

type RevealProps = { chart: PublicChart; result: RoundResult; last: boolean; onNext: () => void };

/** Moves the player's answer to the real data, then shows the score. */
export const Reveal = ({ chart, result, last, onNext }: RevealProps) => {
  const { answer, truth, crowd, score, max, round } = result;
  const t = useTween(1200, 400);
  const done = t >= 1;
  const values = lerp(answer, truth, t);
  const mean = done ? crowd?.mean : undefined;
  return (
    <section className="reveal">
      <ChartHeader chart={chart} />
      <ChartBox>
        {(size) => <StaticView chart={chart} size={size} values={values} ghost={answer} crowd={mean} />}
      </ChartBox>
      {round === 'pie' && <PieLegend chart={chart} values={values} ghost={answer} crowd={mean} />}
      <p className="score" role="status">
        {done ? `${score} of ${max} points` : ' '}
      </p>
      {crowd && done && (
        <p className="crowd-note">
          {CROWD_NOTE[round]} {crowd.players} players.
        </p>
      )}
      <footer className="bar">
        <button type="button" onClick={onNext}>
          {last ? 'See result' : 'Next'}
        </button>
      </footer>
    </section>
  );
};
