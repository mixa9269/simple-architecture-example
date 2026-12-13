import { describe, expect, it } from 'vitest';
import type { AnalyticsEvent } from '~types/analytics';
import { toVisitViews } from '../toVisitViews';

const at = (time: string) => new Date(`2026-12-13T${time}`).getTime();
const search = (visitId: string, time: string, query: string): AnalyticsEvent => ({
  name: 'search_submitted',
  props: { query },
  at: at(time),
  visitId,
  user: null,
});

describe('toVisitViews', () => {
  it('splits the history into visits; guests visiting at once never mix', () => {
    const visits = toVisitViews([
      search('a', '14:05:00', 'house'),
      search('b', '14:06:00', 'fargo'),
      search('a', '14:07:30', 'lost'),
    ]);

    expect(visits.map((visit) => visit.title)).toEqual([
      'Visit · 13 Dec 2026, 14:05 · 2 actions',
      'Visit · 13 Dec 2026, 14:06 · 1 action',
    ]);
    expect(visits[0].items.map((item) => [item.time, item.title])).toEqual([
      ['14:05:00', 'Searched for “house”'],
      ['14:07:30', 'Searched for “lost”'],
    ]);
  });
});
