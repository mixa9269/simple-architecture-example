import type { AnalyticsUser } from '~types/analytics';
import { listAnalyticsEvents } from '~/entities/analyticsEvents';
import { normalizeEmail } from './logIn';

/** The key of everything done without logging in; an email always has "@", so no clash. */
export const ANONYMOUS_KEY = 'anonymous';

/** Whose events these are: the normalized email, or the anonymous group. */
export const toUserKey = (email: string | null): string =>
  email ? normalizeEmail(email) : ANONYMOUS_KEY;

/** One line of the users list: who, how many actions, when the last one was. */
export const summarizeAnalyticsUser = (key: string): AnalyticsUser => {
  const events = listAnalyticsEvents(key);
  return {
    key,
    email: key === ANONYMOUS_KEY ? null : key,
    eventCount: events.length,
    lastAt: events.length > 0 ? Math.max(...events.map((event) => event.at)) : null,
  };
};
