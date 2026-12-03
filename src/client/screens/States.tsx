import { showLoginPrompt } from '@devvit/web/client';

export const LoadingState = () => (
  <div className="state" role="status">
    <p className="day-plate">Warming the kiln…</p>
  </div>
);

/** With no onRetry the error is final: retrying cannot help, so no button promises it will. */
export const ErrorState = ({ message, onRetry }: { message: string; onRetry?: (() => void) | undefined }) => (
  <div className="state" role="alert">
    <p>{message}</p>
    {onRetry && (
      <button type="button" className="primary" onClick={onRetry}>
        Try again
      </button>
    )}
  </div>
);

export const LoggedOutState = () => (
  <div className="state">
    <p>Log in to play today's charts. Your score and streak are kept on your account.</p>
    <button type="button" className="primary" onClick={() => showLoginPrompt()}>
      Log in
    </button>
  </div>
);
