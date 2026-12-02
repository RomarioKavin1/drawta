import { useCallback, useEffect, useState } from 'react';
import { messageOf } from './api';

export type Loaded<T> =
  | { status: 'loading' }
  | { status: 'ready'; data: T }
  | { status: 'error'; message: string };

/** `fetcher` must be stable between renders. */
export const useLoad = <T>(fetcher: () => Promise<T>) => {
  const [state, setState] = useState<Loaded<T>>({ status: 'loading' });
  const reload = useCallback(
    (): Promise<void> =>
      fetcher().then(
        (data) => setState({ status: 'ready', data }),
        (err: unknown) => setState({ status: 'error', message: messageOf(err) })
      ),
    [fetcher]
  );
  useEffect(() => {
    void reload();
  }, [reload]);
  return { state, reload };
};
