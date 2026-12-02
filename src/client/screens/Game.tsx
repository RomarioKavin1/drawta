import { exitExpandedMode } from '@devvit/web/client';
import { useState } from 'react';
import { ROUNDS } from '../../shared/types';
import { chartOf, summaryOf } from '../lib/gameState';
import { useGame } from '../lib/useGame';
import { About } from './About';
import { HowTo } from './HowTo';
import { Leaderboard } from './Leaderboard';
import { Previous } from './Previous';
import { Result } from './Result';
import { Reveal } from './Reveal';
import { Round } from './Round';
import { Sheet } from './Sheet';
import { ErrorState, LoadingState, LoggedOutState } from './States';

type Open = 'how-to' | 'about' | 'leaderboard' | 'previous' | null;

const close = (event: MouseEvent): void => {
  try {
    exitExpandedMode(event);
  } catch {
    // Already inline: nothing to close.
  }
};

export const Game = () => {
  const { game, retry, proceed, lock, next } = useGame();
  const [open, setOpen] = useState<Open>(null);
  const { phase, day, round } = game;
  const kind = ROUNDS[round];
  const chart = day && kind ? chartOf(day, kind) : undefined;
  const result = game.results.find((r) => r.round === kind);
  const inRound = phase === 'round' || phase === 'reveal';

  const screen = () => {
    if (phase === 'error') return <ErrorState message={game.message ?? ''} onRetry={retry} />;
    if (phase === 'logged-out') return <LoggedOutState onPlay={proceed} />;
    if (phase === 'how-to') return <HowTo onStart={proceed} />;
    if (phase === 'round' && chart) {
      return (
        <Round
          key={chart.kind}
          chart={chart}
          locking={game.locking}
          message={game.message}
          onLock={(answer) => void lock(answer)}
        />
      );
    }
    if (phase === 'reveal' && chart && result) {
      return <Reveal key={chart.kind} chart={chart} result={result} last={round === ROUNDS.length - 1} onNext={next} />;
    }
    if (day && (phase === 'result' || phase === 'already-played')) {
      return (
        <Result
          day={day}
          results={game.results}
          summary={summaryOf(game)}
          alreadyPlayed={phase === 'already-played'}
          onLeaderboard={() => setOpen('leaderboard')}
          onPrevious={() => setOpen('previous')}
        />
      );
    }
    return <LoadingState />;
  };

  return (
    <main className="game" data-phase={phase}>
      <header className="bar top-bar">
        <span>
          {day ? `Day ${day.day}` : 'drawta'}
          {inRound && ` · ${round + 1}/${ROUNDS.length}`}
        </span>
        <button type="button" aria-label="How to play" onClick={() => setOpen('how-to')}>
          ?
        </button>
        {day && (
          <button type="button" onClick={() => setOpen('about')}>
            About
          </button>
        )}
        <button type="button" onClick={(e) => close(e.nativeEvent)}>
          Close
        </button>
      </header>
      {screen()}
      {open === 'how-to' && (
        <Sheet title="How to play" onClose={() => setOpen(null)}>
          <HowTo />
        </Sheet>
      )}
      {open === 'about' && day && (
        <Sheet title="About" onClose={() => setOpen(null)}>
          <About charts={day.charts} />
        </Sheet>
      )}
      {open === 'leaderboard' && (
        <Sheet title="Leaderboard" onClose={() => setOpen(null)}>
          <Leaderboard />
        </Sheet>
      )}
      {open === 'previous' && (
        <Sheet title="Previous days" onClose={() => setOpen(null)}>
          <Previous />
        </Sheet>
      )}
    </main>
  );
};
