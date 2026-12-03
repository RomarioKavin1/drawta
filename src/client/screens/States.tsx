import { showLoginPrompt } from '@devvit/web/client';

export const LoadingState = () => (
  <div className="state" role="status">
    <p className="day-plate">Hanging today's charts…</p>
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
    <p>You're not logged in. You can play, but your score, streak and place won't be kept.</p>
    <button type="button" className="primary" onClick={() => showLoginPrompt()}>
      Log in
    </button>
    <button type="button" onClick={onPlay}>
      Play without saving
    </button>
  </div>
);
