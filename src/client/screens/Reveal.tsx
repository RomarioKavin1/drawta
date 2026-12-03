import type { PublicChart, RoundResult } from '../../shared/types';
import { lerp, useTween } from '../lib/useTween';
import { PieLegend, StaticView } from '../rounds/views';
import { ChartBox, ChartHeader } from './ChartArea';

/** One line on how close it was, by share of the round's points. */
const verdict = (score: number, max: number): string => {
  const q = score / max;
  if (q >= 0.9) return 'Spot on.';
  if (q >= 0.7) return 'Close call.';
  if (q >= 0.45) return 'In the right ballpark.';
  if (q >= 0.2) return 'The data had other ideas.';
  return 'Not even close. Nobody saw that coming.';
};

type RevealProps = { chart: PublicChart; result: RoundResult; last: boolean; onNext: () => void };

/** Fired: the real numbers glaze over the player's clay, then the score tag is pressed in. */
export const Reveal = ({ chart, result, last, onNext }: RevealProps) => {
  const { answer, truth, crowd, score, max, round } = result;
  const t = useTween(1200, 400);
  const done = t >= 1;
  const values = lerp(answer, truth, t);
  const mean = done ? crowd?.mean : undefined;
  return (
    <section className="reveal">
      <ChartHeader chart={chart} />
      <ChartBox kiln={!done}>
        {(size) => <StaticView chart={chart} size={size} values={values} ghost={answer} crowd={mean} />}
      </ChartBox>
      {round === 'pie' && <PieLegend chart={chart} values={values} ghost={answer} crowd={mean} />}
      <div className="score-row" role="status">
        {done && (
          <>
            <span className="plate score-plate stamp">
              {score}
              <small>/{max}</small>
            </span>
            <span className="key-line">
              <span>Real</span>
              <span className="you">You</span>
              {crowd && <span className="all">{crowd.players} players</span>}
            </span>
          </>
        )}
      </div>
      <p className="verdict" aria-live="polite">
        {done ? verdict(score, max) : '\u00a0'}
      </p>
      <footer className="actions single">
        <button type="button" className="primary" disabled={!done} onClick={onNext}>
          {last ? 'See your shelf' : 'Next chart'}
        </button>
      </footer>
    </section>
  );
};
