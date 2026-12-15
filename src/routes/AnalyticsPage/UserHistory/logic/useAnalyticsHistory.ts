import { useCallback, useEffect, useRef, useState } from 'react';
import type { AnalyticsHistoryAnswer } from '~types/analytics';
import { loadAnalyticsHistory } from './tasks/loadAnalyticsHistory';

/** The history of one user: loaded on mount and on refresh; the last one stays on screen while loading. */
export function useAnalyticsHistory(userKey: string) {
  const [history, setHistory] = useState<AnalyticsHistoryAnswer | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const request = useRef<AbortController | null>(null);

  const fetchHistory = useCallback(() => {
    request.current?.abort();
    const own = (request.current = new AbortController());
    loadAnalyticsHistory(userKey, own.signal).then((result) => {
      if (own.signal.aborted) return;
      setIsLoading(false);
      if (result.ok) setHistory(result.data);
      setError(result.ok ? null : result.error);
    });
  }, [userKey]);

  useEffect(() => {
    fetchHistory();
    return () => request.current?.abort();
  }, [fetchHistory]);

  const refresh = () => {
    setIsLoading(true);
    fetchHistory();
  };

  return { history, error, isLoading, refresh };
}
