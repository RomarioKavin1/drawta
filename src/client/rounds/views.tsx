/** Plain SVG views. No state and no gestures: those come in through props from the hooks. */
import type { ReactNode, SVGProps } from 'react';
import type { PublicChart } from '../../shared/types';
import { barBands, barFrame } from './barGeometry';
import { clamp, formatValue, midValue, yAt, type Frame, type Size } from './frame';
import { lineFrame, lineX, smoothPath } from './lineGeometry';
import { arcs, FULL, pieFrame, pointAt, slicePath } from './pieGeometry';

export type ViewProps = {
  chart: PublicChart;
  size: Size;
  /** Values for the hidden indexes; null where nothing is set yet. */
  values: readonly (number | null)[];
  /** A second set to compare with (the player's answer once the truth shows). */
  ghost?: readonly number[] | undefined;
  /** Mean answer of everyone. */
  crowd?: readonly number[] | undefined;
  svgProps?: SVGProps<SVGSVGElement>;
};

type SvgFrameProps = {
  chart: PublicChart;
  size: Size;
  svgProps: SVGProps<SVGSVGElement> | undefined;
  children: ReactNode;
};
const SvgFrame = ({ chart, size, svgProps, children }: SvgFrameProps) => (
  <svg
    className="chart"
    width={size.width}
    height={size.height}
    viewBox={`0 0 ${size.width} ${size.height}`}
    role={svgProps ? 'group' : 'img'}
    aria-label={chart.title}
    {...svgProps}
  >
    {children}
  </svg>
);

const YAxis = ({ chart, frame }: { chart: PublicChart; frame: Frame }) =>
  [chart.yMin, midValue(chart), chart.yMax].map((v) => {
    const y = yAt(frame, chart, v);
    return (
      <g key={v}>
        <line className="grid" x1={frame.left} x2={frame.right} y1={y} y2={y} />
        <text x={frame.left} y={y - 3}>
          {formatValue(v)}
        </text>
      </g>
    );
  });

export const LineView = ({ chart, size, values, ghost, crowd, svgProps, cursor }: ViewProps & { cursor?: number }) => {
  const frame = lineFrame(size);
  const { labels, hidden } = chart;
  const count = labels.length;
  const first = hidden[0] ?? count;
  const at = (index: number, value: number) => ({
    x: lineX(frame, count, index),
    y: yAt(frame, chart, value),
  });
  const shown = chart.values.flatMap((v, i) => (v !== null ? [at(i, v)] : []));
  const joint = shown.slice(-1);
  const part = (vs: readonly (number | null)[]): string => {
    const pts = vs.flatMap((v, k) => (v !== null ? [at(first + k, v)] : []));
    return pts.length > 0 ? smoothPath([...joint, ...pts]) : '';
  };
  const cut = lineX(frame, count, first);
  const cursorValue = cursor === undefined ? undefined : values[cursor];
  const cursorX = cursor === undefined ? 0 : lineX(frame, count, first + cursor);
  return (
    <SvgFrame chart={chart} size={size} svgProps={svgProps}>
      <rect
        className="draw-area"
        x={cut}
        y={frame.top}
        width={Math.max(0, frame.right - cut)}
        height={frame.bottom - frame.top}
      />
      <YAxis chart={chart} frame={frame} />
      <text x={frame.left} y={size.height - 6}>
        {labels[0]}
      </text>
      <text x={cut} y={size.height - 6} textAnchor="middle">
        {labels[first]}
      </text>
      <text x={frame.right} y={size.height - 6} textAnchor="end">
        {labels[count - 1]}
      </text>
      <path className="series" d={smoothPath(shown)} />
      {crowd && <path className="crowd" d={part(crowd)} />}
      {ghost && <path className="ghost" d={part(ghost)} />}
      <path className="answer" d={part(values)} />
      {cursor !== undefined && <line className="cursor" x1={cursorX} x2={cursorX} y1={frame.top} y2={frame.bottom} />}
      {svgProps && values.every((v) => v === null) && joint[0] && (
        <g className="cue" transform={`translate(${joint[0].x},${joint[0].y})`}>
          <circle className="cue-ring" r={10} />
          <circle className="cue-dot" r={5} />
          <text x={14} y={-12}>
            start here
          </text>
        </g>
      )}
      {typeof cursorValue === 'number' && (
        <circle className="handle" r={6} cx={cursorX} cy={yAt(frame, chart, cursorValue)} />
      )}
    </SvgFrame>
  );
};

/** Bar labels: shortened on purpose, never cut mid-word when a word boundary fits. */
const short = (s: string): string => {
  const t = s.replace(/ and /g, ' & ');
  if (t.length <= 12) return t;
  const cut = t.lastIndexOf(' ', 11);
  return `${t.slice(0, cut > 4 ? cut : 11)}…`;
};

/** Ticks at the ends, plus zero when the range crosses it (or the middle when it doesn't). */
const ticks = (chart: PublicChart): number[] =>
  chart.yMin < 0 && chart.yMax > 0 ? [chart.yMin, 0, chart.yMax] : [chart.yMin, midValue(chart), chart.yMax];

/** Y axis outside the plot, so tick numbers never sit on a bar. */
const BarYAxis = ({ chart, frame, part }: { chart: PublicChart; frame: Frame; part: 'grid' | 'labels' }) =>
  ticks(chart).map((v) => {
    const y = yAt(frame, chart, v);
    if (part === 'grid') return <line key={v} className="grid" x1={frame.left} x2={frame.right} y1={y} y2={y} />;
    return (
      <g key={v}>
        {frame.left <= 20 && (
          <rect
            className="tick-tag"
            x={frame.left}
            y={y - 17}
            width={formatValue(v).length * 6.5 + 8}
            height={14}
            rx={7}
          />
        )}
        <text
          className={frame.left > 20 ? undefined : 'tick-inside'}
          x={frame.left > 20 ? frame.left - 4 : frame.left + 4}
          y={frame.left > 20 ? y + 4 : y - 6}
          textAnchor={frame.left > 20 ? 'end' : 'start'}
        >
          {formatValue(v)}
        </text>
      </g>
    );
  });

type BarViewProps = ViewProps & {
  handleProps?: (k: number) => SVGProps<SVGRectElement>;
};
export const BarView = ({ chart, size, values, ghost, crowd, svgProps, handleProps }: BarViewProps) => {
  const frame = barFrame(size);
  // Only a playable chart needs thumb-wide hidden bars; a finished one gives every label the same room.
  const bands = barBands(frame, chart.labels.length, handleProps ? chart.hidden : []);
  const zero = yAt(frame, chart, clamp(0, chart.yMin, chart.yMax));
  return (
    <SvgFrame chart={chart} size={size} svgProps={svgProps}>
      <BarYAxis chart={chart} frame={frame} part="grid" />
      {chart.labels.map((label, i) => {
        const band = bands[i];
        if (!band) return null;
        const k = chart.hidden.indexOf(i);
        const value = k < 0 ? chart.values[i] : values[k];
        const top = typeof value === 'number' ? yAt(frame, chart, value) : null;
        const inset = Math.min(3, band.width * 0.15);
        const box = { x: band.x + inset, width: band.width - 2 * inset };
        const mid = band.x + band.width / 2;
        const mark = (v: number | undefined, className: string): ReactNode => {
          if (v === undefined) return null;
          const y = yAt(frame, chart, v);
          return <line className={className} x1={band.x} x2={band.x + band.width} y1={y} y2={y} />;
        };
        return (
          <g key={i}>
            {k >= 0 && (
              <rect
                className="draw-area"
                {...box}
                y={frame.top}
                height={frame.bottom - frame.top}
                {...handleProps?.(k)}
              />
            )}
            {top !== null && (
              <rect
                className={k < 0 ? 'bar' : 'bar bar-answer'}
                {...box}
                y={Math.min(top, zero)}
                height={Math.max(1, Math.abs(top - zero))}
              />
            )}
            {k >= 0 && top !== null && Math.abs(top - zero) > 14 && (
              <rect
                className="sheen"
                x={box.x + box.width * 0.16}
                width={Math.max(2, box.width * 0.14)}
                y={Math.min(top, zero) + 5}
                height={Math.abs(top - zero) - 10}
                rx={3}
              />
            )}
            {k >= 0 && handleProps && (
              <text x={mid} y={(top ?? (frame.top + frame.bottom) / 2) - 5} textAnchor="middle">
                {typeof value === 'number' ? formatValue(Number(value.toPrecision(2))) : '?'}
              </text>
            )}
            {k >= 0 && mark(crowd?.[k], 'crowd')}
            {k >= 0 && mark(ghost?.[k], 'ghost')}
            <text
              className="bar-label"
              transform={`translate(${mid + 4},${frame.bottom + 6}) rotate(-90)`}
              textAnchor="end"
            >
              <title>{label}</title>
              {short(label)}
            </text>
          </g>
        );
      })}
      <line className="axis" x1={frame.left} x2={frame.right} y1={zero} y2={zero} />
      {/* Labels last, so no bar can cover a tick number. */}
      <BarYAxis chart={chart} frame={frame} part="labels" />
    </SvgFrame>
  );
};

/** The glaze's highlight: a short arc just inside the rim of a slice. */
const sheenArc = (frame: ReturnType<typeof pieFrame>, from: number, to: number): string => {
  const pad = (to - from) * 0.18;
  const s = { ...frame, r: frame.r * 0.84 };
  const a = pointAt(s, from + pad);
  const b = pointAt(s, to - pad);
  const large = to - from - 2 * pad > FULL / 2 ? 1 : 0;
  return `M${a.x},${a.y}A${s.r},${s.r} 0 ${large} 1 ${b.x},${b.y}`;
};

type PieViewProps = ViewProps & {
  handleProps?: (i: number) => SVGProps<SVGCircleElement>;
};
export const PieView = ({ chart, size, values, ghost, svgProps, handleProps }: PieViewProps) => {
  const frame = pieFrame(size);
  const slices = arcs(values.map((v) => v ?? 0));
  return (
    <SvgFrame chart={chart} size={size} svgProps={svgProps}>
      {slices.map(({ from, to }, i) => {
        const label = pointAt(frame, (from + to) / 2, 0.65);
        return (
          <g key={i}>
            <path className={i % 2 === 0 ? 'slice' : 'slice slice-odd'} d={slicePath(frame, from, to)} />
            {to - from >= FULL * 0.04 && <path className="sheen-arc" d={sheenArc(frame, from, to)} />}
            {to - from >= 30 && (
              <text x={label.x} y={label.y} textAnchor="middle" dominantBaseline="central">
                {i + 1}
              </text>
            )}
          </g>
        );
      })}
      {ghost && <circle className="truth-rim" cx={frame.cx} cy={frame.cy} r={frame.r + 5} />}
      {ghost &&
        arcs(ghost)
          .slice(0, -1)
          .map(({ to }, i) => {
            const a = pointAt(frame, to, 0.72);
            const b = pointAt(frame, to, 1.12);
            return <line key={i} className="ghost" x1={a.x} y1={a.y} x2={b.x} y2={b.y} />;
          })}
      {handleProps &&
        slices.slice(0, -1).map(({ to }, i) => {
          const rim = pointAt(frame, to);
          return <circle key={i} className="handle" cx={rim.x} cy={rim.y} r={11} {...handleProps(i)} />;
        })}
    </SvgFrame>
  );
};

const pct = (v: number | undefined): string => `${Math.round(v ?? 0)}%`;

/** Slice names as compact chips: the pie itself only has numbers. After firing, real share then yours. */
export const PieLegend = ({ chart, values, ghost }: Omit<ViewProps, 'size' | 'svgProps' | 'crowd'>) => (
  <ul className="pie-chips">
    {chart.labels.map((label, i) => (
      <li key={i}>
        <span className="key">{i + 1}</span>
        <span className="name">{label}</span>
        <strong className="num">{pct(values[i] ?? undefined)}</strong>
        {ghost && (
          <span className="you num" aria-label={`your guess ${pct(ghost[i])}`}>
            {pct(ghost[i])}
          </span>
        )}
      </li>
    ))}
  </ul>
);

/** Full numbers, kept for the recap sheet. */
export const PieTable = ({ chart, values, ghost, crowd }: Omit<ViewProps, 'size' | 'svgProps'>) => (
  <table className="legend">
    {ghost && (
      <thead>
        <tr>
          <th scope="col">Slice</th>
          <th scope="col">Real</th>
          <th scope="col">You</th>
          {crowd && <th scope="col">Everyone</th>}
        </tr>
      </thead>
    )}
    <tbody>
      {chart.labels.map((label, i) => (
        <tr key={i}>
          <th scope="row">
            <span className="key">{i + 1}</span>
            {label}
          </th>
          <td>{(values[i] ?? 0).toFixed(1)}%</td>
          {ghost && <td>{(ghost[i] ?? 0).toFixed(1)}%</td>}
          {crowd && <td>{(crowd[i] ?? 0).toFixed(1)}%</td>}
        </tr>
      ))}
    </tbody>
  </table>
);

/** Any kind of chart, not interactive. */
export const StaticView = (props: Omit<ViewProps, 'svgProps'>) => {
  switch (props.chart.kind) {
    case 'line':
      return <LineView {...props} />;
    case 'bar':
      return <BarView {...props} />;
    case 'pie':
      return <PieView {...props} />;
  }
};
