import { requestExpandedMode } from '@devvit/web/client';
import { useEffect } from 'react';
import { api } from '../lib/api';
import { useLoad } from '../lib/useLoad';

/** Small drawings of the three kinds of chart, half chalked in. */
const FIXTURES = [
  {
    label: 'Line',
    art: (
      <>
        <path d="M4 40 L16 30 L26 34 L36 20" stroke="var(--plate)" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M36 20 L46 26 L56 12" stroke="var(--chalk)" strokeWidth="3" fill="none" strokeDasharray="4 4" strokeLinecap="round" />
      </>
    ),
  },
  {
    label: 'Bars',
    art: (
      <>
        <rect x="6" y="24" width="9" height="22" fill="var(--plate)" />
        <rect x="19" y="12" width="9" height="34" fill="var(--plate)" />
        <rect x="32" y="20" width="9" height="26" fill="none" stroke="var(--chalk)" strokeWidth="2" strokeDasharray="3 3" />
        <rect x="45" y="30" width="9" height="16" fill="none" stroke="var(--chalk)" strokeWidth="2" strokeDasharray="3 3" />
      </>
    ),
  },
  {
    label: 'Pie',
    art: (
      <>
        <circle cx="30" cy="26" r="20" fill="var(--board-line)" />
        <path d="M30 26 L30 6 A20 20 0 0 1 49 32 Z" fill="var(--plate)" />
        <path d="M30 26 L12 37" stroke="var(--chalk)" strokeWidth="2" strokeDasharray="3 3" />
        <circle cx="12" cy="37" r="3.5" fill="var(--amber)" />
      </>
    ),
  },
];

/** Feed card. Inline mode: taps only, nothing here may catch scrolling. */
export const Splash = () => {
  const { state, reload } = useLoad(api.splash);

  // Coming back from the game: the numbers may have changed.
  useEffect(() => {
    const refresh = (): void => void reload();
    window.addEventListener('focus', refresh);
    return () => window.removeEventListener('focus', refresh);
  }, [reload]);

  const data = state.status === 'ready' ? state.data : null;
  return (
    <main className="splash">
      <header className="splash-head">
        <h1 className="wordmark">drawta</h1>
        <span className="plate">{data ? `Day ${data.day}` : 'Today'}</span>
      </header>
      <p className="tagline">Three real charts. Half the numbers are missing.</p>
      <ul className="fixtures" aria-label="Today's three charts">
        {FIXTURES.map((f, i) => (
          <li key={f.label} className="fixture">
            <svg viewBox="0 0 60 50" aria-hidden="true">
              {f.art}
            </svg>
            <span className="label">{f.label}</span>
            {data?.charts[i] && <span className="title">{data.charts[i].title}</span>}
          </li>
        ))}
      </ul>
      <button type="button" className="primary play" onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}>
        {data?.played ? 'See your board' : 'Finish today\'s charts'}
      </button>
      {state.status === 'error' ? (
        <p className="splash-rail">
          Couldn't load today's numbers.
          <button type="button" className="painted" onClick={() => void reload()}>
            Try again
          </button>
        </p>
      ) : (
        <p className="splash-rail">
          {data && (
            <>
              <span>
                <span className="num">{data.players}</span> played today
              </span>
              {data.streak > 0 && (
                <span>
                  <span className="num">{data.streak}</span>-day streak
                </span>
              )}
            </>
          )}
        </p>
      )}
    </main>
  );
};
