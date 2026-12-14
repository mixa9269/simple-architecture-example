import type {
  AnalyticsBatch,
  AnalyticsBatchAnswer,
  AnalyticsEvent,
  AnalyticsHistoryAnswer,
  AnalyticsUsersAnswer,
} from '~types/analytics';
import { callApi } from './callApi';

/** /api/analytics — the tracked actions of the users. */
export const analytics = {
  /** A batch of events; `keepalive` lets the last batch go out while the tab closes. */
  send: (events: AnalyticsEvent[]) =>
    callApi<AnalyticsBatchAnswer>('/api/analytics/events', {
      method: 'POST',
      body: { events } satisfies AnalyticsBatch,
      keepalive: true,
    }),

  /** Everyone with collected events: the anonymous group first, then by last activity. */
  users: (signal?: AbortSignal) => callApi<AnalyticsUsersAnswer>('/api/analytics/users', { signal }),

  /** One user's (or the anonymous group's) events, oldest first. */
  history: (key: string, signal?: AbortSignal) =>
    callApi<AnalyticsHistoryAnswer>(`/api/analytics/users/${encodeURIComponent(key)}/events`, {
      signal,
    }),
};
