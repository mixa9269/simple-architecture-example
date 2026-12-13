import type { AnalyticsUser } from '~types/analytics';
import { api } from '~/api/api';
import { failure, success, type TaskResult } from '~/lib/taskResult';

/** Everyone with collected events: the anonymous group first, then by last activity. */
export const loadAnalyticsUsers = async (signal: AbortSignal): Promise<TaskResult<AnalyticsUser[]>> => {
  try {
    const { users } = await api.analytics.users(signal);
    return success(users);
  } catch (error) {
    return failure(error, signal);
  }
};
