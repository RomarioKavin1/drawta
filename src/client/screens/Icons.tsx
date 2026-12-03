import type { ReactNode } from 'react';
/** Hand-authored icons, one rounded 2.2px stroke, soft corners like pressed clay. */
type IconProps = { size?: number };

const Svg = ({ size = 22, children }: IconProps & { children: ReactNode }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2}
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

export const HelpIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M9 9.2a3 3 0 1 1 4.2 2.8c-.8.4-1.2 1-1.2 1.9v.6" />
    <path d="M12 18h.01" />
    <rect x="3" y="3" width="18" height="18" rx="7" />
  </Svg>
);

export const InfoIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 11v6M12 7.5h.01" />
    <rect x="3" y="3" width="18" height="18" rx="7" />
  </Svg>
);

/** d·r·a·w·t·a: the letters of "data" are glazed coral; a half-drawn line sits under the word. */
const LETTERS = [...'drawta'];
const DATA = new Set([0, 2, 4, 5]);
export const Wordmark = ({ small }: { small?: boolean }) => (
  <span className={small ? 'wordmark small' : 'wordmark'} role="img" aria-label="drawta">
    <span className="letters" aria-hidden="true">
      {LETTERS.map((ch, i) => (
        <span key={i} className={DATA.has(i) ? 'glaze' : undefined}>
          {ch}
        </span>
      ))}
    </span>
    {!small && (
      <svg className="underline" viewBox="0 0 120 12" preserveAspectRatio="none" aria-hidden="true">
        <path className="drawn" d="M3 8 C 14 3, 22 10, 34 6 S 52 3, 60 6" />
        <path className="todo" d="M60 6 C 72 9, 84 2, 96 5 S 110 8, 117 4" />
        <circle className="tip" cx="60" cy="6" r="2.6" />
      </svg>
    )}
  </span>
);

export const EyeIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M2.5 12c2.4-4.2 5.6-6.3 9.5-6.3s7.1 2.1 9.5 6.3c-2.4 4.2-5.6 6.3-9.5 6.3S4.9 16.2 2.5 12z" />
    <circle cx="12" cy="12" r="3" />
  </Svg>
);

export const CloseIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M6 6l12 12M18 6L6 18" />
  </Svg>
);

/**
 * Clay and glaze, referenced from ui.css. `#clay`: the player's soft unfired clay,
 * matte with a fine grain and a puffed edge. `#glaze`: the fired truth, with a
 * specular streak along its top.
 */
export const ClayDefs = () => (
  <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
    <filter id="clay" x="-10%" y="-10%" width="120%" height="120%">
      <feGaussianBlur in="SourceAlpha" stdDeviation="1.6" result="puff" />
      <feSpecularLighting in="puff" surfaceScale="2.5" specularConstant="0.55" specularExponent="9"
        lightingColor="#fff6ee" result="light">
        <feDistantLight azimuth="225" elevation="48" />
      </feSpecularLighting>
      <feComposite in="light" in2="SourceAlpha" operator="in" result="lit" />
      <feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="2" seed="7" result="grain" />
      <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.2  0 0 0 0 0.15  0 0 0 0.18 0" result="tint" />
      <feComposite in="tint" in2="SourceAlpha" operator="in" result="speck" />
      <feMerge>
        <feMergeNode in="SourceGraphic" />
        <feMergeNode in="speck" />
        <feMergeNode in="lit" />
      </feMerge>
    </filter>
    <filter id="glaze" x="-10%" y="-10%" width="120%" height="120%">
      <feGaussianBlur in="SourceAlpha" stdDeviation="1.2" result="puff" />
      <feSpecularLighting in="puff" surfaceScale="2" specularConstant="0.45" specularExponent="30"
        lightingColor="#ffffff" result="light">
        <feDistantLight azimuth="225" elevation="55" />
      </feSpecularLighting>
      <feComposite in="light" in2="SourceAlpha" operator="in" result="lit" />
      <feMerge>
        <feMergeNode in="SourceGraphic" />
        <feMergeNode in="lit" />
      </feMerge>
    </filter>
  </svg>
);

const GLAZES = ['var(--celadon)', 'var(--sky)', 'var(--lilac)', 'var(--butter)'];

/** Streak as a shelf of little glazed pots, one per day (up to ten, then a count). */
export const Pots = ({ count }: { count: number }) => {
  const shown = Math.min(count, 10);
  const width = Math.max(1, shown) * 20;
  return (
    <svg className="pots" width={width} height={24} viewBox={`0 0 ${width} 24`} aria-hidden="true">
      {Array.from({ length: shown }, (_, i) => (
        <g key={i} transform={`translate(${i * 20} 0)`} style={{ animationDelay: `${i * 60}ms` }}>
          <path
            d="M5 4h8c.6 0 1 .5.9 1.1l-.4 1.4c2.2 1.4 3.5 3.8 3.5 6.6 0 4.8-3.4 8.9-7 8.9s-7-4.1-7-8.9c0-2.8 1.3-5.2 3.5-6.6l-.4-1.4C4 4.5 4.4 4 5 4z"
            fill={GLAZES[i % GLAZES.length]}
            stroke="var(--ink-soft)"
            strokeWidth={1.2}
            filter="url(#glaze)"
          />
        </g>
      ))}
    </svg>
  );
};
