import type { AnalyticsEvent } from '~types/analytics';
import { api } from '~/api/api';
import { failure, success, type TaskResult } from '~/lib/taskResult';

/** Hands a batch of tracked actions to the server (the analytics module calls it). */
export const sendAnalyticsEvents = async (events: AnalyticsEvent[]): Promise<TaskResult<number>> => {
  try {
    const { received } = await api.analytics.send(events);
    return success(received);
  } catch (error) {
    return failure(error);
  }
};
