import type { AnalyticsEvent } from '~types/analytics';

/** In-memory tracked actions: user key (an email or the anonymous group) → events, as received. */
const eventsByUser: Record<string, AnalyticsEvent[]> = {};

export function addAnalyticsEvents(key: string, events: AnalyticsEvent[]) {
  eventsByUser[key] = [...(eventsByUser[key] ?? []), ...events];
}

export function setAnalyticsEvents(key: string, events: AnalyticsEvent[]) {
  eventsByUser[key] = events;
}

/** The events of one key, in the order they were received. */
export function listAnalyticsEvents(key: string): AnalyticsEvent[] {
  return eventsByUser[key] ?? [];
}

export function listAnalyticsKeys(): string[] {
  return Object.keys(eventsByUser);
}

/** Tests only: start with no events. */
export function clearAnalyticsEvents() {
  for (const key of Object.keys(eventsByUser)) delete eventsByUser[key];
}
