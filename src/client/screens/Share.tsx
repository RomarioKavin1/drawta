import { canRunAsUser } from '@devvit/web/client';
import { useState } from 'react';
import { api, messageOf } from '../lib/api';

type Status = 'idle' | 'confirm' | 'sending' | 'done' | 'failed';

/** Posts only after a second, explicit tap. */
export const Share = ({ day, total, shared }: { day: number; total: number; shared: boolean }) => {
  const [status, setStatus] = useState<Status>(shared ? 'done' : 'idle');
  const [message, setMessage] = useState('');

  const fail = (text: string): void => {
    setMessage(text);
    setStatus('failed');
  };
  const send = async (event: Event): Promise<void> => {
    setStatus('sending');
    try {
      if (!(await canRunAsUser(event))) {
        fail('Reddit needs your permission before the game can comment for you.');
        return;
      }
      const { ok } = await api.share();
      if (ok) setStatus('done');
      else fail("The comment couldn't be posted. Try again in a moment.");
    } catch (err) {
      fail(messageOf(err));
    }
  };

  if (status === 'idle') {
    return (
      <button type="button" className="primary" onClick={() => setStatus('confirm')}>
        Post my score in the comments
      </button>
    );
  }
  if (status === 'done') return <p className="notice" role="status">Your score is in the comments.</p>;
  return (
    <div className="confirm" role="group" aria-label="Post my score">
      <p role="status">
        {status === 'failed' ? message : `Comment from your account: Day ${day}, ${total} out of 100?`}
      </p>
      <button type="button" disabled={status === 'sending'} onClick={() => setStatus('idle')}>
        Cancel
      </button>
      <button type="button" className="primary" disabled={status === 'sending'} onClick={(e) => void send(e.nativeEvent)}>
        {status === 'sending' ? 'Posting…' : 'Post it'}
      </button>
    </div>
  );
};
