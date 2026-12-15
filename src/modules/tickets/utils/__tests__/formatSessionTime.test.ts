import { describe, expect, it } from 'vitest';
import { formatSessionDate } from '../formatSessionDate';
import { formatSessionTime } from '../formatSessionTime';
import { toBookingPath } from '../toBookingPath';

describe('tickets utils', () => {
  it('puts a session date into words without shifting the day', () => {
    expect(formatSessionDate('2026-12-16')).toBe('Wed, 16 Dec');
    expect(formatSessionDate('2027-01-01')).toBe('Fri, 1 Jan');
  });

  it('adds the time to the date', () => {
    expect(formatSessionTime('2026-12-16', '19:45')).toBe('Wed, 16 Dec · 19:45');
  });

  it('builds the address of the flow and of its steps', () => {
    expect(toBookingPath(5)).toBe('/book/5');
    expect(toBookingPath(5, 'seat')).toBe('/book/5/seat');
  });
});
