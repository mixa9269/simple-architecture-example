import type { AnalyticsEvent } from '~types/analytics';
import type { VisitView } from '../../types';
import { describeEvent } from './describeEvent';
import { pluralizeActions } from '../../../utils/pluralizeActions';
import { formatEventTime } from './formatEventTime';
import { formatVisitStart } from './formatVisitStart';
import { groupByVisit } from './groupByVisit';

/** The history as visits of readable lines: "Visit · 13 Dec 2026, 14:05 · 3 actions" → items. */
export const toVisitViews = (events: AnalyticsEvent[]): VisitView[] =>
  groupByVisit(events).map(({ visitId, events: visitEvents }) => ({
    id: visitId,
    title: `Visit · ${formatVisitStart(visitEvents[0].at)} · ${pluralizeActions(visitEvents.length)}`,
    items: visitEvents.map((event, index) => ({
      id: `${visitId}-${index}`,
      time: formatEventTime(event.at),
      ...describeEvent(event),
    })),
  }));
