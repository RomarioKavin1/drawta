import { showLoginPrompt } from '@devvit/web/client';
import { ROUNDS, type DayResponse, type DaySummary, type RoundResult } from '../../shared/types';
import { chartOf } from '../lib/gameState';
import { PieLegend, StaticView } from '../rounds/views';
import { ChartBox } from './ChartArea';
import { Share } from './Share';

type ResultProps = {
  day: DayResponse;
  results: readonly RoundResult[];
  summary: DaySummary;
  alreadyPlayed: boolean;
  onLeaderboard: () => void;
  onPrevious: () => void;
};

export const Result = ({ day, results, summary, alreadyPlayed, onLeaderboard, onPrevious }: ResultProps) => (
  <section className="result">
    {alreadyPlayed && <p>You already played this day. Here is your result.</p>}
    <p className="total">{summary.total} of 100</p>
    {summary.beats !== null && <p>Closer than {Math.round(summary.beats)}% of players</p>}
    <p>Your answer is dashed, the real data is solid.</p>
    {ROUNDS.map((kind) => {
      const chart = chartOf(day, kind);
      const result = results.find((r) => r.round === kind);
      if (!chart || !result) return null;
      return (
        <article key={kind} className="sub-score">
          <h3>{chart.title}</h3>
          <p>
            {result.score} of {result.max} points
          </p>
          <ChartBox small>
            {(size) => <StaticView chart={chart} size={size} values={result.truth} ghost={result.answer} />}
          </ChartBox>
          {kind === 'pie' && <PieLegend chart={chart} values={result.truth} ghost={result.answer} />}
        </article>
      );
    })}
    {day.loggedIn ? (
      <p>Streak: {summary.streak}</p>
    ) : (
      <p>
        This score isn't saved.{' '}
        <button type="button" onClick={() => showLoginPrompt()}>
          Log in
        </button>
      </p>
    )}
    <footer className="bar">
      {day.loggedIn && <Share day={day.day} total={summary.total} shared={day.shared} />}
      <button type="button" onClick={onLeaderboard}>
        Leaderboard
      </button>
      <button type="button" onClick={onPrevious}>
        Previous days
      </button>
    </footer>
  </section>
);
