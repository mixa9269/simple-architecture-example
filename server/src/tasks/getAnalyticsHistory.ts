import type { AnalyticsHistoryAnswer } from '~types/analytics';
import { listAnalyticsEvents, listAnalyticsKeys } from '~/entities/analyticsEvents';
import { failure, notFound, success, type ServerTaskResult } from '~/lib/taskResult';
import { ANONYMOUS_KEY, summarizeAnalyticsUser } from './analyticsUser';

/** The actions of one user (or of the anonymous group) in the order they happened. */
export const getAnalyticsHistory = (key: string): ServerTaskResult<AnalyticsHistoryAnswer> => {
  try {
    if (key !== ANONYMOUS_KEY && !listAnalyticsKeys().includes(key)) {
      return notFound('No analytics for this user');
    }
    // A stable sort: events of the same millisecond keep the order they were received in.
    const events = [...listAnalyticsEvents(key)].sort((a, b) => a.at - b.at);
    return success({ user: summarizeAnalyticsUser(key), events });
  } catch (error) {
    return failure(error);
  }
};
