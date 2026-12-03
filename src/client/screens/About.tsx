import { navigateTo } from '@devvit/web/client';
import type { PublicChart } from '../../shared/types';

export const About = ({ charts }: { charts: readonly PublicChart[] }) => (
  <>
    <p>Every chart is real, published data. Numbers may be rounded so they fit the chart.</p>
    <h3 className="heading">Where today's numbers come from</h3>
    <ul className="credits">
      {charts.map((c) => (
        <li key={c.id}>
          <strong>{c.title}</strong>
          <span className="muted">
            {c.source} · {c.license}
          </span>
          {c.sourceUrl.startsWith('https://') ? (
            <button type="button" onClick={() => navigateTo(c.sourceUrl)}>
              Open the source
            </button>
          ) : (
            <span className="muted">Link shows after you lock this chart.</span>
          )}
        </li>
      ))}
    </ul>
    <h3 className="heading">Spotted a wrong number?</h3>
    <p>Leave a comment on this post with the chart's title and we'll check it.</p>
  </>
);
