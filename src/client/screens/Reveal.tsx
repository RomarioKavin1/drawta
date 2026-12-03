import { useEffect, useState } from 'react';
import type { PublicChart, RoundResult } from '../../shared/types';
import { lerp, settle, springEase, useTween } from '../lib/useTween';
import { PieLegend, StaticView } from '../rounds/views';
import { ChartBox, ChartHeader } from './ChartArea';

const miss = (a: readonly number[], truth: readonly number[]): number =>
  truth.reduce((s, v, i) => s + Math.abs((a[i] ?? v) - v), 0) / Math.max(1, truth.length);

/** One short line on how close it was; the crowd is only blamed when it did better. */
const verdict = (score: number, max: number, crowdCloser: boolean): string => {
  const q = score / max;
  if (q >= 0.9) return 'Spot on.';
  if (q >= 0.7) return 'Close call.';
  if (q >= 0.45) return 'Right ballpark.';
  if (q >= 0.2) return crowdCloser ? 'The crowd read it better.' : 'The data had other ideas.';
  return crowdCloser ? 'Not close. The crowd did better.' : 'Nobody saw that coming.';
};

type RevealProps = { chart: PublicChart; result: RoundResult; last: boolean; onNext: () => void };

/** Fired: the real numbers glaze over the player's clay, then the score tag is pressed in, then the crowd. */
export const Reveal = ({ chart, result, last, onNext }: RevealProps) => {
  const { answer, truth, crowd, score, max, round } = result;
  const tween = useTween(1300, 400, springEase);
  const [skipped, setSkipped] = useState(false);
  const t = skipped ? 1 : tween;
  const done = t >= 1;
  const [crowdIn, setCrowdIn] = useState(false);
  useEffect(() => {
    if (!done || !crowd) return undefined;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const id = window.setTimeout(() => setCrowdIn(true), reduced ? 0 : 700);
    return () => window.clearTimeout(id);
  }, [done, crowd]);
  const values = settle(round, lerp(answer, truth, t), chart.yMin, chart.yMax);
  const mean = crowdIn && round !== 'pie' ? crowd?.mean : undefined;
  const crowdCloser = !!crowd && miss(crowd.mean, truth) < miss(answer, truth) * 0.6;
  return (
    <section className={['reveal', t <= 0 && 'waiting', done && 'landed'].filter(Boolean).join(' ')}>
      <ChartHeader chart={chart} source />
      <ChartBox kiln={!done} onTap={done ? undefined : () => setSkipped(true)}>
        {(size) => <StaticView chart={chart} size={size} values={values} ghost={answer} crowd={mean} />}
      </ChartBox>
      {round === 'pie' && <PieLegend chart={chart} values={values} ghost={done ? answer : undefined} />}
      <div className="foot-status score-row" role="status">
        {done && (
          <>
            <span className="plate score-plate stamp">
              {score}
              <small>/{max}</small>
            </span>
            <span className="score-words">
              <span className="verdict">{crowdIn || !crowd ? verdict(score, max, crowdCloser) : '\u00a0'}</span>
              <span className="key-line">
                <span>Real</span>
                <span className="you">You</span>
                {mean && <span className="all">Crowd average</span>}
              </span>
            </span>
          </>
        )}
      </div>
      <footer className="actions single">
        <button type="button" className="primary" disabled={!done} onClick={onNext}>
          {last ? 'See your shelf' : 'Next chart'}
        </button>
      </footer>
    </section>
  );
};
