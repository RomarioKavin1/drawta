import { requestExpandedMode } from '@devvit/web/client';
import { useEffect } from 'react';
import { api } from '../lib/api';
import { useLoad } from '../lib/useLoad';
import { Wordmark } from './Icons';

/** Clay glazes: each fill is lit from the top left, darker on its shaded side, with a soft drop shadow. */
const PuffDefs = () => (
  <defs>
    {(
      [
        ['plum', '#7a5672', '#4a3045', '#36202f'],
        ['coral', '#ffbfa5', '#f08a68', '#d9694a'],
        ['butter', '#fff3cc', '#f4d98a', '#ddb85a'],
        ['rose', '#ffd6e1', '#f0a3b8', '#d97b96'],
        ['mint', '#e6f8ee', '#9fd8b9', '#6fb894'],
      ] as const
    ).map(([id, light, mid, dark]) => (
      <g key={id}>
        <linearGradient id={`g-${id}`} x1="0" y1="0" x2="1" y2="0.25">
          <stop offset="0" stopColor={light} />
          <stop offset="0.55" stopColor={mid} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
        <radialGradient id={`r-${id}`} cx="0.32" cy="0.28" r="0.85">
          <stop offset="0" stopColor={light} />
          <stop offset="0.55" stopColor={mid} />
          <stop offset="1" stopColor={dark} />
        </radialGradient>
      </g>
    ))}
    <filter id="clay-shadow" x="-20%" y="-20%" width="140%" height="150%">
      <feDropShadow dx="0.4" dy="1.6" stdDeviation="1.1" floodColor="#5a2846" floodOpacity="0.3" />
    </filter>
  </defs>
);

/** A clay axis frame: rounded plum L with a light top edge. */
const Axes = ({ ticks = false }: { ticks?: boolean }) => (
  <g filter="url(#clay-shadow)">
    <path
      d="M7 5 V43 H57"
      stroke="url(#g-plum)"
      strokeWidth="3.6"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {ticks &&
      [13, 21, 29, 37].map((y) => (
        <path key={y} d={`M7 ${y} H10.5`} stroke="#4a3045" strokeWidth="2" strokeLinecap="round" />
      ))}
    <path d="M6.2 6 V42.2 H56" stroke="#fff" strokeOpacity="0.35" strokeWidth="0.8" fill="none" strokeLinecap="round" />
  </g>
);

/** A glazed bead on the line, with its shine. */
const Bead = ({ x, y, glaze = 'coral' }: { x: number; y: number; glaze?: string }) => (
  <g filter="url(#clay-shadow)">
    <circle cx={x} cy={y} r="3.6" fill={`url(#r-${glaze})`} />
    <circle cx={x - 1.1} cy={y - 1.2} r="1" fill="#fff" opacity="0.75" />
  </g>
);

/** A clay bar standing on the axis: lit face, shaded side, a shine down the left. */
const ClayBar = ({ x, h, glaze }: { x: number; h: number; glaze: string }) => (
  <g filter="url(#clay-shadow)">
    <rect x={x} y={41 - h} width="8.5" height={h} rx="2.6" fill={`url(#g-${glaze})`} />
    <rect x={x + 1.6} y={43 - h} width="1.3" height={h - 6} rx="0.65" fill="#fff" opacity="0.5" />
  </g>
);

/** A pie slice from `a` to `b` degrees (clockwise from 12), pushed out by `pop` along its middle. */
const slice = (a: number, b: number, r: number, pop = 0): string => {
  const rad = (d: number) => ((d - 90) * Math.PI) / 180;
  const mid = rad((a + b) / 2);
  const cx = 30 + pop * Math.cos(mid);
  const cy = 25 + pop * Math.sin(mid);
  const p = (d: number) => `${(cx + r * Math.cos(rad(d))).toFixed(2)} ${(cy + r * Math.sin(rad(d))).toFixed(2)}`;
  return `M${cx.toFixed(2)} ${cy.toFixed(2)} L${p(a)} A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${p(b)} Z`;
};

/** Small drawings of the three kinds of chart, half made, in glazed clay. */
const FIXTURES = [
  {
    label: 'Line',
    art: (
      <>
        <Axes ticks />
        <path
          d="M14 34 L24 21 L34 27 L44 13"
          stroke="url(#g-coral)"
          strokeWidth="3.4"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#clay-shadow)"
        />
        <path
          d="M44 13 L53 18"
          stroke="#694a60"
          strokeOpacity="0.55"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeDasharray="0.01 4.4"
        />
        <Bead x={14} y={34} />
        <Bead x={24} y={21} />
        <Bead x={34} y={27} />
        <Bead x={44} y={13} />
        <circle
          cx="53"
          cy="18"
          r="3.2"
          fill="rgb(255 255 255 / 0.6)"
          stroke="#694a60"
          strokeOpacity="0.5"
          strokeWidth="1"
          strokeDasharray="1.6 1.4"
        />
      </>
    ),
  },
  {
    label: 'Bars',
    art: (
      <>
        <Axes />
        <ClayBar x={13} h={20} glaze="rose" />
        <ClayBar x={24} h={32} glaze="coral" />
        <ClayBar x={35} h={26} glaze="butter" />
        <rect
          x="46"
          y="24"
          width="8.5"
          height="17"
          rx="2.6"
          fill="rgb(255 255 255 / 0.5)"
          stroke="#694a60"
          strokeOpacity="0.5"
          strokeWidth="1"
          strokeDasharray="2 1.6"
        />
      </>
    ),
  },
  {
    label: 'Pie',
    art: (
      <>
        <g filter="url(#clay-shadow)">
          <path d={slice(0, 225, 19)} fill="url(#r-coral)" />
          <path d={slice(225, 300, 19)} fill="url(#r-butter)" />
          <path d={slice(300, 360, 19, 4.5)} fill="url(#r-mint)" />
        </g>
        {/* rim shine and the seam where the slices meet */}
        <path
          d={`M${30 + 15.5 * Math.cos((-160 * Math.PI) / 180)} ${25 + 15.5 * Math.sin((-160 * Math.PI) / 180)} A15.5 15.5 0 0 1 ${30 + 15.5 * Math.cos((-95 * Math.PI) / 180)} ${25 + 15.5 * Math.sin((-95 * Math.PI) / 180)}`}
          stroke="#fff"
          strokeOpacity="0.55"
          strokeWidth="1.6"
          fill="none"
          strokeLinecap="round"
        />
        <path d={slice(225, 300, 19)} fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="0.8" />
        <circle cx="30" cy="25" r="2.4" fill="url(#r-plum)" />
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
        <p className="tagline ended">This post has ended. Today's charts are in the newest drawta post.</p>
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
        {data?.closed ? 'See the answers' : data?.played ? 'See your shelf' : "Shape today's charts"}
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
