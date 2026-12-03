import { showLoginPrompt } from '@devvit/web/client';

export const LoadingState = () => (
  <div className="state" role="status">
    <p className="day-plate">Warming the kiln…</p>
  </div>
);

export const ErrorState = ({ message, onRetry }: { message: string; onRetry: () => void }) => (
  <div className="state" role="alert">
    <p>{message}</p>
    <button type="button" className="primary" onClick={onRetry}>
      Try again
    </button>
  </div>
);

export const LoggedOutState = ({ onPlay }: { onPlay: () => void }) => (
  <div className="state">
    <p>Playing logged out: nothing is saved.</p>
    <button type="button" className="primary" onClick={() => showLoginPrompt()}>
      Log in
    </button>
    <button type="button" onClick={onPlay}>
      Play anyway
    </button>
  </div>
);
