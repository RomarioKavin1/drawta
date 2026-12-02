import { navigateTo } from '@devvit/web/client';
import { api } from '../lib/api';
import { useLoad } from '../lib/useLoad';
import { ErrorState, LoadingState } from './States';

export const Previous = () => {
  const { state, reload } = useLoad(api.previous);
  if (state.status === 'loading') return <LoadingState />;
  if (state.status === 'error') {
    return <ErrorState message={state.message} onRetry={() => void reload()} />;
  }
  const { days } = state.data;
  if (days.length === 0) return <p>No earlier days yet.</p>;
  return (
    <ul className="previous">
      {days.map((d) => (
        <li key={d.day}>
          <button type="button" onClick={() => navigateTo(d.url)}>
            Day {d.day}: {d.score === null ? 'not finished' : `${d.score} of 100`}
          </button>
        </li>
      ))}
    </ul>
  );
};
