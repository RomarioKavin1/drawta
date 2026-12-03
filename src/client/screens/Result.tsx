import { showLoginPrompt } from '@devvit/web/client';
import { useEffect, useState } from 'react';
import { ROUNDS, type ChartKind, type DayResponse, type DaySummary, type RoundResult } from '../../shared/types';
import { chartOf } from '../lib/gameState';
import { PieLegend, StaticView } from '../rounds/views';
import { ChartBox } from './ChartArea';
import { Tally } from './Icons';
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
        <div className="plate total-plate">
          <span className="num">{summary.total}</span>
          <span className="of">out of 100</span>
        </div>
        <div className="full-time-facts">
          {summary.beats !== null ? (
            <p className="beats">
              Closer than <strong>{Math.round(summary.beats)}%</strong> of players
            </p>
          ) : (
            <p className="beats">Day {day.day}, full time</p>
          )}
          {day.loggedIn ? (
            <p className="tally">
              <Tally count={summary.streak} />
              {summary.streak === 1 ? '1 day in a row' : `${summary.streak} days in a row`}
            </p>
          ) : (
            <p className="tally">Not saved: you're logged out.</p>
          )}
          {day.recent && day.recent.days > 1 && (
            <p className="form-line">
              Last 30 days: <span className="num">{day.recent.days}</span> played · best{' '}
              <span className="num">{day.recent.best}</span> · average <span className="num">{day.recent.average}</span>
            </p>
          )}
          {alreadyPlayed && <p className="muted">You've played today. Here's your board.</p>}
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
              <header>
                <h3>
                  <span className="muted">{NAMES[kind]} · </span>
                  {chart.title}
                </h3>
                <span className="plate points">
                  {result.score}/{result.max}
                </span>
              </header>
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
