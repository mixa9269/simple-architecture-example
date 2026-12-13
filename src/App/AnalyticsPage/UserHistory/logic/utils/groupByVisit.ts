import type { AnalyticsEvent } from '~types/analytics';

export interface Visit {
  visitId: string;
  events: AnalyticsEvent[];
}

/**
 * Splits a history into visits (page loads), keeping the order of the events.
 * Guests of the anonymous group visit at the same time: their events never mix in one visit.
 */
export const groupByVisit = (events: AnalyticsEvent[]): Visit[] => {
  const visits = new Map<string, AnalyticsEvent[]>();
  for (const event of events) visits.set(event.visitId, [...(visits.get(event.visitId) ?? []), event]);
  return [...visits].map(([visitId, visitEvents]) => ({ visitId, events: visitEvents }));
};
