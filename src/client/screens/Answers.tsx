import type { CSSProperties } from 'react';
import type { DayResponse, RoundResult } from '../../shared/types';
import { ROUNDS } from '../../shared/types';
import { chartOf } from '../lib/gameState';
import { PieLegend, StaticView } from '../rounds/views';
import { ChartBox } from './ChartArea';

const GLAZE = { line: 'var(--celadon)', bar: 'var(--sky)', pie: 'var(--lilac)' } as const;

/** A day that is over: nothing to play, only the answers, with the player's guess laid over them if they played. */
export const Answers = ({ day, results }: { day: DayResponse; results: RoundResult[] }) => {
  const total = results.length === ROUNDS.length ? results.reduce((s, r) => s + r.score, 0) : null;
  return (
    <section className="answers">
      <header className="answers-head">
        <h2>Day {day.day} is over</h2>
        <p>
          {total === null ? 'Here are the answers.' : `You scored ${total}. Here are the answers.`} Today's charts are in
          the newest post.
        </p>
      </header>
      {ROUNDS.map((kind) => {
        const chart = chartOf(day, kind);
        const truth = day.answers?.[kind];
        if (!chart || !truth) return null;
        const mine = results.find((r) => r.round === kind);
        return (
          <article key={kind} className="recap" data-view="real" style={{ '--glaze': GLAZE[kind] } as CSSProperties}>
            <h3 className="recap-title">{chart.title}</h3>
            <p className="recap-meta">
              {chart.unit} · {chart.source}
              {mine ? ` · you scored ${mine.score}/${mine.max}` : ''}
            </p>
            <ChartBox small>
              {(size) => <StaticView chart={chart} size={size} values={truth} ghost={mine?.answer} />}
            </ChartBox>
            {kind === 'pie' && <PieLegend chart={chart} values={truth} ghost={mine?.answer} />}
          </article>
        );
      })}
    </section>
  );
};
