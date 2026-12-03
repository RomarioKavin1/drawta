import { showLoginPrompt } from '@devvit/web/client';
import { useEffect, useState, type CSSProperties } from 'react';
import { ROUNDS, type ChartKind, type DayResponse, type DaySummary, type RoundResult } from '../../shared/types';
import { chartOf } from '../lib/gameState';
import { PieTable, StaticView } from '../rounds/views';
import { ChartBox, ChartHeader } from './ChartArea';
import { Pots } from './Icons';
import { Share } from './Share';
import { Sheet } from './Sheet';

type ResultProps = {
  day: DayResponse;
  results: readonly RoundResult[];
  summary: DaySummary;
  alreadyPlayed?: boolean;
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

const GLAZE: Record<ChartKind, string> = { line: 'var(--celadon)', bar: 'var(--sky)', pie: 'var(--lilac)' };

/** One fired piece, seen again: opened from the shelf. */
const Recap = ({ day, result }: { day: DayResponse; result: RoundResult }) => {
  const chart = chartOf(day, result.round);
  if (!chart) return null;
  return (
    <article className="sub-score" style={{ '--glaze': GLAZE[result.round] } as CSSProperties}>
      <ChartHeader chart={chart} source />
      <ChartBox small>
        {(size) => <StaticView chart={chart} size={size} values={result.truth} ghost={result.answer} />}
      </ChartBox>
      {result.round === 'pie' ? (
        <PieTable chart={chart} values={result.truth} ghost={result.answer} />
      ) : (
        <p className="key-line">
          <span>Real data</span>
          <span className="you">Your guess</span>
        </p>
      )}
    </article>
  );
};

export const Result = ({ day, results, summary, onLeaderboard, onPrevious }: ResultProps) => {
  const now = useClock();
  const [open, setOpen] = useState<ChartKind | null>(null);
  const openResult = results.find((r) => r.round === open);
  return (
    <section className="result">
      <div className="full-time">
        <ol className="linescore" aria-label="Score by chart. Tap a piece to see it again.">
          {ROUNDS.map((kind) => {
            const r = results.find((x) => x.round === kind);
            return (
              <li key={kind}>
                <button
                  type="button"
                  className="plate piece"
                  disabled={!r}
                  aria-label={`${NAMES[kind]}: ${r?.score ?? 0} of ${r?.max ?? 0}. See it again.`}
                  onClick={() => setOpen(kind)}
                >
                  <span className="label">{NAMES[kind]}</span>
                  <span className="num">
                    {r?.score ?? 0}
                    <small>/{r?.max ?? 0}</small>
                  </span>
                </button>
              </li>
            );
          })}
          <li className="plate total-plate">
            <span className="label">Total</span>
            <span className="num">{summary.total}</span>
          </li>
        </ol>
        <div className="full-time-facts">
          {summary.beats !== null && (
            <p className="beats">Closer than {Math.round(summary.beats)}% of players</p>
          )}
          {day.loggedIn ? (
            summary.streak > 0 && (
              <p className="tally">
                <Pots count={summary.streak} />
                {summary.streak === 1 ? '1 day in a row' : `${summary.streak} days in a row`}
              </p>
            )
          ) : (
            <p className="tally">Not saved: you're logged out.</p>
          )}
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
          Top players
        </button>
        <button type="button" onClick={onPrevious}>
          Earlier days
        </button>
      </div>

      <p className="next-day">
        Next charts in <span className="num">{untilNext(now)}</span>
      </p>

      {open && openResult && (
        <Sheet title={NAMES[open]} onClose={() => setOpen(null)}>
          <Recap day={day} result={openResult} />
        </Sheet>
      )}
    </section>
  );
};
