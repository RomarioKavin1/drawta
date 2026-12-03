/** How to play: the first screen on a first visit, and a sheet from the help button. */
const STEPS = [
  { pts: 40, name: 'Line', text: 'Chalk in the rest of the line. Go over any stretch again to fix it.' },
  { pts: 30, name: 'Bars', text: 'Drag each empty bar up or down to where you think it is.' },
  { pts: 30, name: 'Pie', text: 'Drag the amber pegs round the edge to size each slice.' },
];

export const HowTo = ({ onStart }: { onStart?: () => void }) => (
  <section className={onStart ? 'how-to-screen' : 'how-to'}>
    {onStart && <h2>Three real charts. Half the numbers are missing.</h2>}
    <ol className="steps">
      {STEPS.map((s) => (
        <li key={s.name}>
          <span className="num">{s.pts}</span>
          <p>
            <strong>{s.name}</strong>
            {s.text}
          </p>
        </li>
      ))}
    </ol>
    <p className={onStart ? 'muted' : undefined}>
      Lock each chart once to see the real data. A new set goes up every day.
    </p>
    {onStart && (
      <button type="button" className="primary" onClick={onStart}>
        Start today's charts
      </button>
    )}
  </section>
);
