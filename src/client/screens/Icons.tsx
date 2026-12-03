import type { ReactNode } from 'react';
/** Hand-authored icons, one 2px stroke, drawn to the plate module. */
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
    <rect x="3" y="3" width="18" height="18" rx="2" />
  </Svg>
);

export const InfoIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 11v6M12 7.5h.01" />
    <rect x="3" y="3" width="18" height="18" rx="2" />
  </Svg>
);

export const CloseIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M6 6l12 12M18 6L6 18" />
  </Svg>
);

/** Chalk texture for the player's strokes; referenced by `.answer` in ui.css. */
export const ChalkDefs = () => (
  <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
    <filter id="chalk" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="grain" />
      <feDisplacementMap in="SourceGraphic" in2="grain" scale="2.2" xChannelSelector="R" yChannelSelector="G" result="rough" />
      <feComponentTransfer in="grain" result="holes">
        <feFuncA type="discrete" tableValues="1 1 1 0.55 1" />
      </feComponentTransfer>
      <feComposite in="rough" in2="holes" operator="in" />
    </filter>
  </svg>
);

/** Streak as a tally: groups of five strokes, chalked on the board. */
export const Tally = ({ count }: { count: number }) => {
  const shown = Math.min(count, 20);
  const groups = Math.ceil(shown / 5);
  const width = Math.max(1, groups) * 26;
  return (
    <svg width={width} height={22} viewBox={`0 0 ${width} 22`} aria-hidden="true">
      {Array.from({ length: shown }, (_, i) => {
        const g = Math.floor(i / 5);
        const k = i % 5;
        const x0 = g * 26 + 3;
        return k < 4 ? (
          <path key={i} d={`M${x0 + k * 5} 3V19`} stroke="var(--chalk)" strokeWidth={2.4} strokeLinecap="round" />
        ) : (
          <path key={i} d={`M${x0 - 2} 16L${x0 + 18} 6`} stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" />
        );
      })}
    </svg>
  );
};
