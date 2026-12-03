import { requestExpandedMode } from '@devvit/web/client';
import { useEffect } from 'react';
import { api } from '../lib/api';
import { useLoad } from '../lib/useLoad';
import { Wordmark } from './Icons';

/** Puffy clay: a plum fill lit from the top left, a soft white highlight, a drop shadow. */
const PuffDefs = () => (
  <defs>
    <linearGradient id="puff-plum" x1="0" y1="0" x2="0.3" y2="1">
      <stop offset="0" stopColor="#7a5672" />
      <stop offset="0.55" stopColor="#4a3045" />
      <stop offset="1" stopColor="#3a2236" />
    </linearGradient>
    <radialGradient id="puff-plum-r" cx="0.35" cy="0.3" r="0.8">
      <stop offset="0" stopColor="#80597a" />
      <stop offset="0.6" stopColor="#4a3045" />
      <stop offset="1" stopColor="#36202f" />
    </radialGradient>
    <radialGradient id="puff-bisque" cx="0.35" cy="0.3" r="0.85">
      <stop offset="0" stopColor="#fff7f1" />
      <stop offset="0.6" stopColor="#f1d9cd" />
      <stop offset="1" stopColor="#d9b8ab" />
    </radialGradient>
    <radialGradient id="puff-coral" cx="0.35" cy="0.3" r="0.8">
      <stop offset="0" stopColor="#ffc0a6" />
      <stop offset="0.6" stopColor="#f08a68" />
      <stop offset="1" stopColor="#d9694a" />
    </radialGradient>
    <filter id="puff-shadow" x="-20%" y="-20%" width="140%" height="150%">
      <feDropShadow dx="0" dy="1.6" stdDeviation="1.3" floodColor="#5a2846" floodOpacity="0.32" />
    </filter>
  </defs>
);

const LINE_DONE = 'M5 40 C 10 33, 15 36, 20 33 S 30 22, 35 22';
const LINE_TODO = 'M35 22 C 41 23, 45 28, 49 24 S 54 14, 56 12';

/** One stuffed baffle of a quilted bar. */
const Pillow = ({ x, y, w, filled }: { x: number; y: number; w: number; filled: boolean }) =>
  filled ? (
    <g>
      <rect x={x} y={y} width={w} height={6.4} rx={3.2} fill="url(#puff-plum)" />
      <ellipse cx={x + w * 0.38} cy={y + 1.9} rx={w * 0.26} ry={1} fill="#fff" opacity="0.38" />
    </g>
  ) : (
    <rect
      x={x + 0.4}
      y={y + 0.4}
      width={w - 0.8}
      height={5.6}
      rx={2.8}
      fill="rgb(255 255 255 / 0.45)"
      stroke="var(--ink-soft)"
      strokeOpacity="0.5"
      strokeWidth="0.8"
      strokeDasharray="1.6 1.4"
    />
  );

const QuiltBar = ({ x, pillows, filled }: { x: number; pillows: number; filled: boolean }) => (
  <g filter={filled ? 'url(#puff-shadow)' : undefined}>
    {Array.from({ length: pillows }, (_, i) => (
      <Pillow key={i} x={x} y={44 - 6.4 - i * 5.2} w={11} filled={filled} />
    ))}
  </g>
);

/** Small drawings of the three kinds of chart, half made, stuffed like a puffer jacket. */
const FIXTURES = [
  {
    label: 'Line',
    art: (
      <>
        <g filter="url(#puff-shadow)">
          <path d={LINE_DONE} stroke="url(#puff-plum)" strokeWidth="7" fill="none" strokeLinecap="round" />
          {/* pinched seams across the tube */}
          <path d={LINE_DONE} stroke="#2a1626" strokeOpacity="0.35" strokeWidth="7" fill="none" strokeDasharray="0.7 5.8" strokeDashoffset="-3" />
        </g>
        <path
          d={LINE_DONE}
          transform="translate(-0.5 -1.6)"
          stroke="#fff"
          strokeOpacity="0.42"
          strokeWidth="1.8"
          fill="none"
          strokeLinecap="round"
          strokeDasharray="3.6 2.9"
          strokeDashoffset="-4.4"
        />
        <path d={LINE_TODO} stroke="var(--ink-soft)" strokeOpacity="0.5" strokeWidth="4" fill="none" strokeLinecap="round" strokeDasharray="0.01 5.6" />
        <circle cx="35" cy="22" r="4.6" fill="url(#puff-coral)" filter="url(#puff-shadow)" />
        <ellipse cx="33.6" cy="20.4" rx="1.6" ry="1" fill="#fff" opacity="0.6" />
      </>
    ),
  },
  {
    label: 'Bars',
    art: (
      <>
        <QuiltBar x={4} pillows={3} filled />
        <QuiltBar x={17} pillows={5} filled />
        <QuiltBar x={30} pillows={4} filled={false} />
        <QuiltBar x={43} pillows={2} filled={false} />
      </>
    ),
  },
  {
    label: 'Pie',
    art: (
      <>
        <g filter="url(#puff-shadow)">
          <circle cx="30" cy="25" r="20" fill="url(#puff-bisque)" />
          <path d="M30 25 L30 5 A20 20 0 0 1 49 31 Z" fill="url(#puff-plum-r)" />
        </g>
        {/* quilting: a stitched ring and stitched seams */}
        <circle cx="30" cy="25" r="11" fill="none" stroke="#5a2846" strokeOpacity="0.28" strokeWidth="0.7" strokeDasharray="1.3 1.3" />
        <path d="M30 25 L30 5 M30 25 L49 31" stroke="#fff" strokeOpacity="0.5" strokeWidth="0.8" strokeDasharray="1.3 1.3" />
        <ellipse cx="22" cy="14" rx="5" ry="2.4" fill="#fff" opacity="0.45" transform="rotate(-30 22 14)" />
        <ellipse cx="37" cy="12" rx="3" ry="1.4" fill="#fff" opacity="0.3" transform="rotate(30 37 12)" />
        <path d="M30 25 L12 36" stroke="var(--ink-soft)" strokeOpacity="0.6" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="0.01 3.4" />
        <circle cx="12" cy="36" r="4" fill="url(#puff-coral)" filter="url(#puff-shadow)" />
        <ellipse cx="10.8" cy="34.6" rx="1.4" ry="0.9" fill="#fff" opacity="0.6" />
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
  if (data?.retired) {
    return (
      <main className="splash">
        <header className="splash-head">
          <h1>
            <Wordmark />
          </h1>
        </header>
        <p className="tagline">This post has ended. Today's charts are in the newest drawta post.</p>
      </main>
    );
  }
  return (
    <main className="splash">
      <header className="splash-head">
        <h1>
          <Wordmark />
        </h1>
        <span className="plate day-pill">{data ? `Day ${data.day}` : 'Today'}</span>
      </header>
      <p className={data?.played ? 'tagline played' : 'tagline'}>
        {data?.closed ? (
          data.played && typeof data.total === 'number' ? (
            <>
              Day over. You scored <span className="num">{data.total}</span>.
            </>
          ) : (
            "This day is over. Today's charts are in the newest post."
          )
        ) : data?.played && typeof data.total === 'number' ? (
          <>
            You scored <span className="num">{data.total}</span>. New charts tomorrow.
          </>
        ) : (
          'Three real charts, half made. Finish them.'
        )}
      </p>
      <ul className="fixtures shelf" aria-label="Today's three charts">
        {FIXTURES.map((f, i) => (
          <li key={f.label} className="plate fixture">
            <svg viewBox="0 0 60 50" aria-hidden="true">
              {i === 0 && <PuffDefs />}
              {f.art}
            </svg>
            <span className="kind">{f.label}</span>
          </li>
        ))}
      </ul>
      {data?.charts[0] && !data.played && !data.closed && <p className="hook">Today: {data.charts[0].title}</p>}
      <button type="button" className="primary play" onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}>
        {data?.closed ? 'See the answers' : data?.played ? 'See your shelf' : 'Shape today\'s charts'}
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
                <span className="num">{data.players}</span> {data.closed ? 'played' : 'played today'}
              </span>
              {data.streak >= 2 && (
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
