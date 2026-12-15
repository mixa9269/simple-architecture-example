import { describe, expect, it } from 'vitest';
import { CHOSEN, OPTIONS } from '../../testUtils/bookingTestUtils';
import {
  selectCinema,
  selectHall,
  selectSession,
  selectSessions,
  selectTakenSeats,
} from '../bookingSelectors';
import { EMPTY_BOOKING, type BookingState } from '../bookingStore';

const state = (choices: Partial<BookingState>): BookingState => ({
  ...EMPTY_BOOKING,
  showId: 5,
  options: OPTIONS,
  status: 'ready',
  ...choices,
});

describe('booking selectors', () => {
  it('find the chosen cinema, its hall and the chosen session', () => {
    const chosen = state(CHOSEN);
    expect(selectCinema(chosen)?.name).toBe('Aurora');
    expect(selectHall(chosen)).toEqual({ rows: ['A', 'B', 'C'], seatsPerRow: 6 });
    expect(selectSessions(chosen)).toHaveLength(3);
    expect(selectSession(chosen)?.time).toBe('19:45');
    expect(selectTakenSeats(chosen)).toEqual(['C5']);
  });

  it('return stable empty values before the choices', () => {
    const empty = state({});
    expect(selectCinema(empty)).toBeNull();
    expect(selectSession(empty)).toBeNull();
    expect(selectSessions(empty)).toBe(selectSessions(state({})));
    expect(selectTakenSeats(empty)).toBe(selectTakenSeats(state({})));
  });

  it('do not find a session of another cinema', () => {
    expect(selectSession(state({ cinemaId: 'loft', sessionId: CHOSEN.sessionId }))).toBeNull();
  });
});
