import { navigateTo } from '@devvit/web/client';
import type { PublicChart } from '../../shared/types';

export const About = ({ charts }: { charts: readonly PublicChart[] }) => (
  <section className="about">
    <h3>Data in this post</h3>
    <ul>
      {charts.map((c) => (
        <li key={c.id}>
          <div>{c.title}</div>
          <div>
            {c.source} ({c.license}){' '}
            {c.sourceUrl.startsWith('https://') && (
              <button type="button" onClick={() => navigateTo(c.sourceUrl)}>
                Open source
              </button>
            )}
          </div>
        </li>
      ))}
    </ul>
    <h3>Report a problem</h3>
    <p>Is a chart wrong or is something broken? Leave a comment on this post with the chart's title.</p>
  </section>
);
