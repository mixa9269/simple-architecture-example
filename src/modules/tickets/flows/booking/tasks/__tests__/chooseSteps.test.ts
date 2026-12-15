import { beforeEach, describe, expect, it, vi } from 'vitest';
import { track } from '~/lib/analytics';
import { CHOSEN, setBooking } from '../../testUtils/bookingTestUtils';
import { bookingStore } from '../../entities/bookingStore';
import { chooseCinema } from '../chooseCinema';
import { chooseSeat } from '../chooseSeat';
import { chooseSession } from '../chooseSession';

vi.mock('~/lib/analytics', () => ({ track: vi.fn() }));

const choices = () => {
  const { cinemaId, sessionId, seat } = bookingStore.getState();
  return { cinemaId, sessionId, seat };
};

beforeEach(() => vi.mocked(track).mockClear());

describe('choosing step by step', () => {
  it('a cinema clears the session and the seat', () => {
    setBooking(CHOSEN);
    chooseCinema('loft');
    expect(choices()).toEqual({ cinemaId: 'loft', sessionId: null, seat: null });
    expect(track).toHaveBeenCalledWith('cinema_selected', { showId: 5, cinema: 'Loft Cinema' });
  });

  it('a session clears the seat', () => {
    setBooking(CHOSEN);
    chooseSession('aurora_2026-12-16_16:30');
    expect(choices()).toEqual({ cinemaId: 'aurora', sessionId: 'aurora_2026-12-16_16:30', seat: null });
    expect(track).toHaveBeenCalledWith('session_selected', { showId: 5, date: '2026-12-16', time: '16:30' });
  });

  it('a free seat is chosen, a taken one is not', () => {
    setBooking({ ...CHOSEN, seat: null });
    chooseSeat('C5');
    expect(choices().seat).toBeNull();
    chooseSeat('A1');
    expect(choices().seat).toBe('A1');
    expect(track).toHaveBeenCalledTimes(1);
    expect(track).toHaveBeenCalledWith('seat_selected', { showId: 5, seat: 'A1' });
  });

  it('ignores what is not on offer', () => {
    setBooking({ cinemaId: 'aurora' });
    chooseCinema('nowhere');
    chooseSession('loft_2026-12-16_22:10'); // a session of another cinema
    expect(choices()).toEqual({ cinemaId: 'aurora', sessionId: null, seat: null });
    expect(track).not.toHaveBeenCalled();
  });
});
