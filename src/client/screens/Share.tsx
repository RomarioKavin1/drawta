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
      else fail('The comment could not be posted.');
    } catch (err) {
      fail(messageOf(err));
    }
  };

  if (status === 'idle') {
    return (
      <button type="button" onClick={() => setStatus('confirm')}>
        Share as comment
      </button>
    );
  }
  if (status === 'done') return <p role="status">Your comment is posted.</p>;
  return (
    <div className="confirm" role="group" aria-label="Share as comment">
      <p role="status">
        {status === 'failed'
          ? message
          : `Post a comment from your account with your Day ${day} score (${total} of 100)?`}
      </p>
      <button type="button" disabled={status === 'sending'} onClick={() => setStatus('idle')}>
        Cancel
      </button>
      <button type="button" disabled={status === 'sending'} onClick={(e) => void send(e.nativeEvent)}>
        {status === 'sending' ? 'Posting…' : 'Post comment'}
      </button>
    </div>
  );
};
