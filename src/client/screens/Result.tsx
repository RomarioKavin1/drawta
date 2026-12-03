import { showLoginPrompt } from '@devvit/web/client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ROUNDS, type ChartKind, type DayResponse, type DaySummary, type RoundResult } from '../../shared/types';
import { chartOf } from '../lib/gameState';
import { settle, useMorph } from '../lib/useTween';
import { PieLegend, StaticView } from '../rounds/views';
import { ChartBox } from './ChartArea';
import { EyeIcon, Pots } from './Icons';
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

const NAMES: Record<ChartKind, string> = {
  line: 'Line',
  bar: 'Bars',
  pie: 'Pie',
};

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

const GLAZE: Record<ChartKind, string> = {
  line: 'var(--celadon)',
  bar: 'var(--sky)',
  pie: 'var(--lilac)',
};

type View = 'real' | 'yours';

/** One fired piece, seen again: one answer at a time; tap the eye to lay the other over it, or hold it for a peek. */
const Recap = ({ day, result }: { day: DayResponse; result: RoundResult }) => {
  const [view, setView] = useState<View>('real');
  const [peek, setPeek] = useState(false);
  const press = useRef<{ at: number; was: boolean } | null>(null);
  const chart = chartOf(day, result.round);
  const morphed = useMorph(view === 'real' ? result.truth : result.answer, 700);
  if (!chart) return null;
  const shown = settle(result.round, morphed, chart.yMin, chart.yMax);
  const target = view === 'real' ? result.truth : result.answer;
  const other = target === result.truth ? result.answer : result.truth;
  // A quick tap toggles the overlay (screen readers and switches only ever tap); a long press peeks and lets go.
  const down = (): void => {
    press.current = { at: Date.now(), was: peek };
    setPeek(true);
  };
  const up = (): void => {
    const p = press.current;
    press.current = null;
    if (p) setPeek(Date.now() - p.at < 300 ? !p.was : false);
  };
  const leave = (): void => {
    if (press.current && Date.now() - press.current.at >= 300) setPeek(false);
    press.current = null;
  };
  return (
    <article
      className="recap"
      data-view={view}
      data-peek={peek || undefined}
      style={{ '--glaze': GLAZE[result.round] } as CSSProperties}
    >
      <h3 className="recap-title">{chart.title}</h3>
      <p className="recap-meta">
        {chart.unit} · {chart.source}
      </p>
      <ChartBox small>
        {(size) => <StaticView chart={chart} size={size} values={shown} ghost={peek ? other : undefined} />}
      </ChartBox>
      {result.round === 'pie' && <PieLegend chart={chart} values={shown} ghost={peek ? other : undefined} />}
      <div className="recap-controls">
        <div className="segmented" role="radiogroup" aria-label="Show">
          {(['real', 'yours'] as const).map((v) => (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={view === v}
              className={view === v ? 'on' : undefined}
              onClick={() => setView(v)}
            >
              {v === 'real' ? 'Real data' : 'Your guess'}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="peek"
          aria-pressed={peek}
          aria-label={view === 'real' ? 'Lay your guess over it' : 'Lay the real data over it'}
          title="Tap to compare, or hold for a peek"
          onPointerDown={down}
          onPointerUp={up}
          onPointerLeave={leave}
          onPointerCancel={leave}
          onKeyDown={(e) => {
            if (e.key === ' ' || e.key === 'Enter') {
              e.preventDefault();
              if (!e.repeat) setPeek((p) => !p);
            }
          }}
          onContextMenu={(e) => e.preventDefault()}
        >
          <EyeIcon />
        </button>
      </div>
      <p className="recap-hint">Tap the eye to compare.</p>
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
          {summary.beats !== null && summary.beats >= 1 && (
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
