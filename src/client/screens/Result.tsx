import { showLoginPrompt } from '@devvit/web/client';
import { useEffect, useState } from 'react';
import { ROUNDS, type ChartKind, type DayResponse, type DaySummary, type RoundResult } from '../../shared/types';
import { chartOf } from '../lib/gameState';
import { PieLegend, StaticView } from '../rounds/views';
import { ChartBox } from './ChartArea';
import { Pots } from './Icons';
import { Share } from './Share';

type ResultProps = {
  day: DayResponse;
  results: readonly RoundResult[];
  summary: DaySummary;
  alreadyPlayed: boolean;
  onLeaderboard: () => void;
  onPrevious: () => void;
};

const NAMES: Record<ChartKind, string> = { line: 'Line', bar: 'Bars', pie: 'Pie' };

/** Time until the next daily post at 12:00 UTC. */
const untilNext = (now: number): string => {
  const next = new Date(now);
  next.setUTCHours(12, 0, 0, 0);
  if (next.getTime() <= now) next.setUTCDate(next.getUTCDate() + 1);
  const mins = Math.max(0, Math.round((next.getTime() - now) / 60_000));
  return `${Math.floor(mins / 60)}h ${String(mins % 60).padStart(2, '0')}m`;
};

const useClock = (): number => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, []);
  return now;
};

export const Result = ({ day, results, summary, alreadyPlayed, onLeaderboard, onPrevious }: ResultProps) => {
  const now = useClock();
  return (
    <section className="result">
      <div className="full-time">
        <ol className="linescore" aria-label="Score by chart">
          {ROUNDS.map((kind) => {
            const r = results.find((x) => x.round === kind);
            return (
              <li key={kind} className="plate">
                <span className="label">{NAMES[kind]}</span>
                <span className="num">
                  {r?.score ?? 0}
                  <small>/{r?.max ?? 0}</small>
                </span>
              </li>
            );
          })}
          <li className="plate total-plate">
            <span className="label">Total</span>
            <span className="num">{summary.total}</span>
          </li>
        </ol>
        <div className="full-time-facts">
          <p className="beats">
            {summary.beats !== null
              ? `Closer than ${Math.round(summary.beats)}% of players`
              : `Day ${day.day}, out of the kiln`}
          </p>
          {day.loggedIn ? (
            <p className="tally">
              <Pots count={summary.streak} />
              {summary.streak === 1 ? '1 day in a row' : `${summary.streak} days in a row`}
            </p>
          ) : (
            <p className="tally">Not saved: you're logged out.</p>
          )}
          {alreadyPlayed && <p className="muted">You've played today. Here's your shelf.</p>}
        </div>
      </div>

      <div className="result-actions">
        {day.loggedIn ? (
          <Share day={day.day} total={summary.total} shared={day.shared} />
        ) : (
          <button type="button" className="primary" onClick={() => showLoginPrompt()}>
            Log in to keep your streak
          </button>
        )}
        <button type="button" onClick={onLeaderboard}>
          League table
        </button>
        <button type="button" onClick={onPrevious}>
          Earlier days
        </button>
      </div>

      <p className="next-day">
        Next charts go up in <span className="num">{untilNext(now)}</span>
      </p>

      <div className="sub-scores">
        <p className="key-line">
          <span>Real data</span>
          <span className="you">Your guess</span>
        </p>
        {ROUNDS.map((kind) => {
          const chart = chartOf(day, kind);
          const result = results.find((r) => r.round === kind);
          if (!chart || !result) return null;
          return (
            <article key={kind} className="sub-score">
              <h3>
                <span className="muted">{NAMES[kind]} · </span>
                {chart.title}
              </h3>
              <ChartBox small>
                {(size) => <StaticView chart={chart} size={size} values={result.truth} ghost={result.answer} />}
              </ChartBox>
              {kind === 'pie' && <PieLegend chart={chart} values={result.truth} ghost={result.answer} />}
            </article>
          );
        })}
      </div>
    </section>
  );
};
