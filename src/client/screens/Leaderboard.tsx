import { api } from '../lib/api';
import { useLoad } from '../lib/useLoad';
import { ErrorState, LoadingState } from './States';

export const Leaderboard = () => {
  const { state, reload } = useLoad(api.leaderboard);
  if (state.status === 'loading') return <LoadingState />;
  if (state.status === 'error') {
    return <ErrorState message={state.message} onRetry={() => void reload()} />;
  }
  const { rows, me, day } = state.data;
  return (
    <section className="leaderboard">
      <p>Day {day}</p>
      {rows.length === 0 ? (
        <p>No scores yet.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th scope="col">Place</th>
              <th scope="col">Player</th>
              <th scope="col">Score</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.username} aria-current={r.username === me?.username ? 'true' : undefined}>
                <td>{r.rank}</td>
                <td>{r.username}</td>
                <td>{r.score}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {me && (
        <p>
          Your place: {me.rank}, score {me.score}
        </p>
      )}
    </section>
  );
};
