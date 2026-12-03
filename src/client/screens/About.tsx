import { navigateTo } from '@devvit/web/client';
import type { PublicChart } from '../../shared/types';

export const About = ({ charts }: { charts: readonly PublicChart[] }) => (
  <>
    <p>Every chart is real, published data.</p>
    <ul className="credits">
      {charts.map((c) => (
        <li key={c.id}>
          {c.sourceUrl.startsWith('https://') ? (
            <button type="button" className="link" onClick={() => navigateTo(c.sourceUrl)}>
              {c.title}
            </button>
          ) : (
            <strong>{c.title}</strong>
          )}
          <span className="muted">
            {c.source} · {c.license}
            {!c.sourceUrl.startsWith('https://') && ' · link after you fire it'}
          </span>
        </li>
      ))}
    </ul>
    <p className="muted footnote">
      Numbers may be rounded to fit. Spotted a wrong one? Comment on the post with the chart's title.
    </p>
  </>
);
