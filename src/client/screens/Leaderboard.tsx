import { api } from '../lib/api';
import { useLoad } from '../lib/useLoad';
import { ErrorState, LoadingState } from './States';

export const Leaderboard = () => {
  const { state, reload } = useLoad(api.leaderboard);
  if (state.status === 'loading') return <LoadingState />;
  if (state.status === 'error') {
    return <ErrorState message={state.message} onRetry={() => void reload()} />;
  }
  const { rows, me } = state.data;
  return (
    <>
      {me && (
        <p className="me-line">
          You: <span className="num">#{me.rank}</span> · <span className="num">{me.score}</span>
        </p>
      )}
      {rows.length === 0 ? (
        <p>Nobody has finished today's charts yet. Be the first on the table.</p>
      ) : (
        <table className="league">
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">Player</th>
              <th scope="col" className="pts-col">
                Score
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.username} aria-current={r.username === me?.username ? 'true' : undefined}>
                <td className="rank">{r.rank}</td>
                <td className="name">
                  <span className="who">
                    {r.avatarUrl ? (
                      <img
                        src={r.avatarUrl}
                        alt=""
                        width={28}
                        height={28}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.visibility = 'hidden';
                        }}
                      />
                    ) : (
                      <span className="no-avatar" aria-hidden="true" />
                    )}
                    <span className="uname">{r.username}</span>
                    {(r.streak ?? 0) >= 2 && (
                      <span className="streak-badge" aria-label={`${r.streak}-day streak`}>
                        {r.streak}
                      </span>
                    )}
                  </span>
                </td>
                <td className="pts">{r.score}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
};
