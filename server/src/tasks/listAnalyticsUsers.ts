import type { AnalyticsUsersAnswer } from '~types/analytics';
import { listAnalyticsKeys } from '~/entities/analyticsEvents';
import { failure, success, type ServerTaskResult } from '~/lib/taskResult';
import { ANONYMOUS_KEY, summarizeAnalyticsUser } from './analyticsUser';

/** Everyone with collected events: the anonymous group always first, then the most recently active. */
export const listAnalyticsUsers = (): ServerTaskResult<AnalyticsUsersAnswer> => {
  try {
    const users = listAnalyticsKeys()
      .filter((key) => key !== ANONYMOUS_KEY)
      .map(summarizeAnalyticsUser)
      .sort((a, b) => (b.lastAt ?? 0) - (a.lastAt ?? 0));
    return success({ users: [summarizeAnalyticsUser(ANONYMOUS_KEY), ...users] });
  } catch (error) {
    return failure(error);
  }
};
