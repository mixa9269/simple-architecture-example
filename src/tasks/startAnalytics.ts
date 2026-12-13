import { connectAnalytics } from '~/lib/analytics';
import { success, type TaskResult } from '~/lib/taskResult';
import { sendAnalyticsEvents } from './sendAnalyticsEvents';

/**
 * Starts sending the tracked actions to our server (called once from main.tsx, after the session
 * is restored, so the first events already belong to the user). A failed batch is sent again later.
 */
export const startAnalytics = (): TaskResult<null> => {
  connectAnalytics({ send: async (events) => (await sendAnalyticsEvents(events)).ok });
  return success(null);
};
