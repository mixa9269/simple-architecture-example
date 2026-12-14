import type { AnalyticsHistoryAnswer } from '~types/analytics';
import { api } from '~/api/api';
import { failure, success, type TaskResult } from '~/lib/taskResult';

/** One user's (or the anonymous group's) actions, oldest first. */
export const loadAnalyticsHistory = async (
  key: string,
  signal: AbortSignal,
): Promise<TaskResult<AnalyticsHistoryAnswer>> => {
  try {
    return success(await api.analytics.history(key, signal));
  } catch (error) {
    return failure(error, signal);
  }
};
