import { requestExpandedMode } from '@devvit/web/client';
import { useEffect } from 'react';
import { api } from '../lib/api';
import { useLoad } from '../lib/useLoad';

/** Static picture of the three chart types. */
const Preview = () => (
  <svg className="preview" viewBox="0 0 220 60" aria-hidden="true">
    <path className="series" d="M5,45L25,30L45,38L60,15" />
    <rect className="bar" x="85" y="30" width="12" height="25" />
    <rect className="bar" x="102" y="15" width="12" height="40" />
    <rect className="bar" x="119" y="38" width="12" height="17" />
    <circle className="slice" cx="185" cy="32" r="24" />
    <path className="axis" d="M185,32V8M185,32L205,45M185,32L164,20" />
  </svg>
);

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
      <h1>drawta</h1>
      <p>{data ? `Day ${data.day}` : ' '}</p>
      <Preview />
      <button type="button" onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}>
        {data?.played ? 'See your result' : 'Play'}
      </button>
      {state.status === 'error' ? (
        <p>
          Could not load today's numbers.{' '}
          <button type="button" onClick={() => void reload()}>
            Try again
          </button>
        </p>
      ) : (
        <p>{data ? `${data.players} played · your streak: ${data.streak}` : ' '}</p>
      )}
    </main>
  );
};
