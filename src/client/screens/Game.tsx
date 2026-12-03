import { exitExpandedMode } from '@devvit/web/client';
import { useState } from 'react';
import { MAX_SCORE, ROUNDS, type ChartKind } from '../../shared/types';
import { chartOf, summaryOf } from '../lib/gameState';
import { useGame } from '../lib/useGame';
import { About } from './About';
import { Answers } from './Answers';
import { HowTo } from './HowTo';
import { ClayDefs, CloseIcon, HelpIcon, InfoIcon, Wordmark } from './Icons';
import { Leaderboard } from './Leaderboard';
import { Previous } from './Previous';
import { Result } from './Result';
import { Reveal } from './Reveal';
import { Round } from './Round';
import { Sheet } from './Sheet';
import { ErrorState, LoadingState, LoggedOutState } from './States';

type Open = 'how-to' | 'about' | 'leaderboard' | 'previous' | null;

const NAMES: Record<ChartKind, string> = {
  line: 'Line',
  bar: 'Bars',
  pie: 'Pie',
};

const close = (event: MouseEvent): void => {
  try {
    exitExpandedMode(event);
  } catch {
    // Already inline: nothing to close.
  }
};

export const Game = () => {
  const { game, retry, proceed, lock, next, dismiss } = useGame();
  const [open, setOpen] = useState<Open>(null);
  const { phase, day, round } = game;
  const kind = ROUNDS[round];
  const chart = day && kind ? chartOf(day, kind) : undefined;
  const result = game.results.find((r) => r.round === kind);
  const inRound = phase === 'round' || phase === 'reveal';

  const screen = () => {
    if (phase === 'error') return <ErrorState message={game.message ?? ''} onRetry={game.final ? undefined : retry} />;
    if (phase === 'logged-out') return <LoggedOutState />;
    if (phase === 'how-to') return <HowTo onStart={proceed} />;
    if (phase === 'round' && chart) {
      return (
        <Round
          key={chart.kind}
          chart={chart}
          locking={game.locking}
          message={game.message}
          onLock={(answer) => void lock(answer)}
          onChange={dismiss}
        />
      );
    }
    if (phase === 'reveal' && chart && result) {
      return <Reveal key={chart.kind} chart={chart} result={result} last={round === ROUNDS.length - 1} onNext={next} />;
    }
    if (day && phase === 'closed') return <Answers day={day} results={game.results} />;
    if (day && (phase === 'result' || phase === 'already-played')) {
      return (
        <Result
          day={day}
          results={game.results}
          summary={summaryOf(game)}
          onLeaderboard={() => setOpen('leaderboard')}
          onPrevious={() => setOpen('previous')}
        />
      );
    }
    return <LoadingState />;
  };

  return (
    <main className="game" data-phase={phase}>
      <ClayDefs />
      <header className="top-bar">
        {inRound ? (
          <ol className="innings" aria-label="Rounds">
            {ROUNDS.map((k, i) => {
              const done = game.results.find((r) => r.round === k);
              const now = i === round;
              return (
                <li
                  key={k}
                  className={done && !now ? 'done' : undefined}
                  aria-current={now ? 'step' : undefined}
                  aria-label={done && !now ? `${NAMES[k]}: ${done.score} of ${MAX_SCORE[k]}` : NAMES[k]}
                >
                  <span className="label">{NAMES[k]}</span>
                  {done && !now && (
                    <span className="num">
                      {done.score}
                      <small>/{MAX_SCORE[k]}</small>
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        ) : (
          <span className="day-plate" style={{ flex: 1 }}>
            <Wordmark small />
            {day && <span className="day-suffix"> · Day {day.day}</span>}
          </span>
        )}
        <button type="button" className="painted icon" aria-label="How to play" onClick={() => setOpen('how-to')}>
          <HelpIcon />
        </button>
        {day && (
          <button type="button" className="painted icon" aria-label="About the data" onClick={() => setOpen('about')}>
            <InfoIcon />
          </button>
        )}
        <button type="button" className="painted icon" aria-label="Close" onClick={(e) => close(e.nativeEvent)}>
          <CloseIcon />
        </button>
      </header>
      {screen()}
      {open === 'how-to' && (
        <Sheet title="How to play" onClose={() => setOpen(null)}>
          <HowTo />
        </Sheet>
      )}
      {open === 'about' && day && (
        <Sheet title="The data" onClose={() => setOpen(null)}>
          <About charts={day.charts} />
        </Sheet>
      )}
      {open === 'leaderboard' && (
        <Sheet title="Today's top players" onClose={() => setOpen(null)}>
          <Leaderboard />
        </Sheet>
      )}
      {open === 'previous' && (
        <Sheet title="Earlier days" onClose={() => setOpen(null)}>
          <Previous recent={day?.recent ?? null} />
        </Sheet>
      )}
    </main>
  );
};
