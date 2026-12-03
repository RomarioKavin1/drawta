import { navigateTo } from '@devvit/web/client';
import type { RecentStats } from '../../shared/types';
import { api } from '../lib/api';
import { useLoad } from '../lib/useLoad';
import { ErrorState, LoadingState } from './States';

export const Previous = ({ recent }: { recent: RecentStats | null }) => {
  const { state, reload } = useLoad(api.previous);
  if (state.status === 'loading') return <LoadingState />;
  if (state.status === 'error') {
    return <ErrorState message={state.message} onRetry={() => void reload()} />;
  }
  const { days } = state.data;
  const form =
    recent && recent.days > 0 ? (
      <p className="form-line">
        Last 30 days: <span className="num">{recent.days}</span> played, best{' '}
        <span className="num">{recent.best}</span>, average <span className="num">{recent.average}</span>, longest
        streak <span className="num">{recent.bestStreak}</span>.
      </p>
    ) : null;
  if (days.length === 0) {
    return (
      <>
        {form}
        <p>This is the first day. Earlier shelves will show up here.</p>
      </>
    );
  }
  return (
    <>
    {form}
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
    </>
  );
};
