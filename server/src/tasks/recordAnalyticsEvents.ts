import type { AnalyticsBatchAnswer, AnalyticsEvent } from '~types/analytics';
import { addAnalyticsEvents, listAnalyticsEvents, setAnalyticsEvents } from '~/entities/analyticsEvents';
import { failure, success, type ServerTaskResult } from '~/lib/taskResult';
import { ANONYMOUS_KEY, toUserKey } from './analyticsUser';

/** The server keeps memory in check: only the newest events of each user. */
export const MAX_EVENTS_PER_USER = 500;

const groupByUser = (events: AnalyticsEvent[]): Map<string, AnalyticsEvent[]> => {
  const groups = new Map<string, AnalyticsEvent[]>();
  for (const event of events) {
    const key = toUserKey(event.user);
    // Stored with the normalized email, so the history shows one spelling.
    const user = key === ANONYMOUS_KEY ? null : key;
    groups.set(key, [...(groups.get(key) ?? []), { ...event, user }]);
  }
  return groups;
};

/** Stores a batch of tracked actions under their users; a guest's go to the anonymous group. */
export const recordAnalyticsEvents = (
  events: AnalyticsEvent[],
): ServerTaskResult<AnalyticsBatchAnswer> => {
  try {
    for (const [key, group] of groupByUser(events)) {
      addAnalyticsEvents(key, group);
      const all = listAnalyticsEvents(key);
      if (all.length > MAX_EVENTS_PER_USER) setAnalyticsEvents(key, all.slice(-MAX_EVENTS_PER_USER));
    }
    return success({ received: events.length });
  } catch (error) {
    return failure(error);
  }
};
