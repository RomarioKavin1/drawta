import { showLoginPrompt } from '@devvit/web/client';

export const LoadingState = () => (
  <p className="state" role="status">
    Loading…
  </p>
);

export const ErrorState = ({ message, onRetry }: { message: string; onRetry: () => void }) => (
  <div className="state" role="alert">
    <p>{message}</p>
    <button type="button" onClick={onRetry}>
      Try again
    </button>
  </div>
);

export const LoggedOutState = ({ onPlay }: { onPlay: () => void }) => (
  <div className="state">
    <p>You are logged out. You can play, but your score won't be saved.</p>
    <button type="button" onClick={() => showLoginPrompt()}>
      Log in
    </button>
    <button type="button" onClick={onPlay}>
      Play without saving
    </button>
  </div>
);
