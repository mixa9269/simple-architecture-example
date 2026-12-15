import { describe, expect, it } from 'vitest';
import { OPTIONS } from '../../../../../testUtils/bookingTestUtils';
import { groupSessionsByDate } from '../groupSessionsByDate';

describe('groupSessionsByDate', () => {
  it('groups the times by day and marks the chosen one', () => {
    const days = groupSessionsByDate(OPTIONS.cinemas[0].sessions, 'aurora_2026-12-16_19:45');

    expect(days.map((day) => day.label)).toEqual(['Wed, 16 Dec', 'Thu, 17 Dec']);
    expect(days[0].sessions).toEqual([
      { id: 'aurora_2026-12-16_16:30', time: '16:30', isChosen: false },
      { id: 'aurora_2026-12-16_19:45', time: '19:45', isChosen: true },
    ]);
  });

  it('has no days without sessions', () => {
    expect(groupSessionsByDate([], null)).toEqual([]);
  });
});
