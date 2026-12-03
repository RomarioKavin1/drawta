/** How to play: the first screen on a first visit, and a sheet from the help button. */
const STEPS = [
  { name: 'Line', text: 'Draw the rest of the line.' },
  { name: 'Bars', text: 'Drag the dashed bars up or down.' },
  { name: 'Pie', text: 'Drag the pegs to size the slices.' },
];

export const HowTo = ({ onStart }: { onStart?: () => void }) => (
  <section className={onStart ? 'how-to-screen' : 'how-to'}>
    <ol className="steps">
      {STEPS.map((s) => (
        <li key={s.name}>
          <p>
            <strong>{s.name}</strong>
            {s.text}
          </p>
        </li>
      ))}
    </ol>
    <p className="muted">Fire it locks your guess and shows the real data.</p>
    {!onStart && <p className="muted">New charts every day.</p>}
    {onStart && (
      <button type="button" className="primary" onClick={onStart}>
        Shape today's charts
      </button>
    )}
  </section>
);
