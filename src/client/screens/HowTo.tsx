/** Body of "How to play": shown as a screen on the first visit and in a sheet from "?". */
export const HowTo = ({ onStart }: { onStart?: () => void }) => (
  <section className="how-to">
    <p>Three real charts, part of each is missing. Fill it in, then see the real data.</p>
    <ol>
      <li>Line (40 points): draw the rest of the line. Go over any part again to change it.</li>
      <li>Bars (30 points): drag the top of each missing bar.</li>
      <li>Pie (30 points): drag the handles on the edge to size the slices.</li>
    </ol>
    <p>You can lock each chart once. A new set appears every day.</p>
    {onStart && (
      <button type="button" onClick={onStart}>
        Start
      </button>
    )}
  </section>
);
