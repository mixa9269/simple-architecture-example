import type { AnalyticsEvent } from '~types/analytics';
import { badRequest, success, type ServerTaskResult } from '~/lib/taskResult';

const MAX_BATCH = 50;
const NAME = /^[a-z_]{1,40}$/;
const MAX_PROPS_LENGTH = 1000;

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** One event of the body, or null when it doesn't look like one. */
const parseEvent = (value: unknown): AnalyticsEvent | null => {
  if (!isPlainObject(value)) return null;
  const { name, props, at, visitId, user } = value;
  if (typeof name !== 'string' || !NAME.test(name)) return null;
  if (!isPlainObject(props) || JSON.stringify(props).length > MAX_PROPS_LENGTH) return null;
  if (typeof at !== 'number' || !Number.isFinite(at)) return null;
  if (typeof visitId !== 'string' || visitId.length === 0 || visitId.length > 40) return null;
  if (user !== null && typeof user !== 'string') return null;
  // The name is the client's: the server stores any well-formed event, the page describes the known ones.
  return { name, props, at, visitId, user } as AnalyticsEvent;
};

/** Body `{ events: [...] }` of POST /api/analytics/events → the events, all well-formed. */
export const parseAnalyticsBatch = (body: unknown): ServerTaskResult<AnalyticsEvent[]> => {
  const events = isPlainObject(body) ? body.events : undefined;
  if (!Array.isArray(events) || events.length === 0 || events.length > MAX_BATCH) {
    return badRequest(`Send 1 to ${MAX_BATCH} events`);
  }
  const parsed = events.map(parseEvent);
  if (parsed.some((event) => event === null)) {
    return badRequest('Every event needs name, props, at, visitId and user');
  }
  return success(parsed as AnalyticsEvent[]);
};
