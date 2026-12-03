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
  if (days.length === 0) return <p>This is the first day. Earlier boards will show up here.</p>;
  return (
    <ul className="previous">
      {days.map((d) => (
        <li key={d.day}>
          <button type="button" onClick={() => navigateTo(d.url)}>
            <span>Day {d.day}</span>
            {d.score === null ? <span className="muted">Not played</span> : <span className="num">{d.score}</span>}
          </button>
        </li>
      ))}
    </ul>
  );
};
