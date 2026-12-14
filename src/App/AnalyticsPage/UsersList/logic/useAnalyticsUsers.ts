import { useCallback, useEffect, useRef, useState } from 'react';
import type { AnalyticsUser } from '~types/analytics';
import { loadAnalyticsUsers } from './tasks/loadAnalyticsUsers';

/**
 * The users list: loaded on mount and on refresh; the last list stays on screen while loading.
 * `loadedAt` is the moment of the answer: "5 min ago" counts from it, and render stays pure.
 */
export function useAnalyticsUsers() {
  const [users, setUsers] = useState<AnalyticsUser[]>([]);
  const [loadedAt, setLoadedAt] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const request = useRef<AbortController | null>(null);

  const fetchUsers = useCallback(() => {
    request.current?.abort();
    const own = (request.current = new AbortController());
    loadAnalyticsUsers(own.signal).then((result) => {
      if (own.signal.aborted) return;
      setIsLoading(false);
      if (result.ok) {
        setUsers(result.data);
        setLoadedAt(Date.now());
      }
      setError(result.ok ? null : result.error);
    });
  }, []);

  useEffect(() => {
    fetchUsers();
    return () => request.current?.abort();
  }, [fetchUsers]);

  const refresh = () => {
    setIsLoading(true);
    fetchUsers();
  };

  return { users, loadedAt, error, isLoading, refresh };
}
