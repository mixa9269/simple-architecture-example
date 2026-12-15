import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { selectUserEmail } from '~/entities/session/sessionSlice';
import { store } from '~/entities/store';
import { track } from '~/lib/analytics';
import { errorResponse, okResponse } from '~/testUtils/fixtures';
import { setSession } from '~/testUtils/storeTestUtils';
import { makeTicket } from '~/modules/tickets/testUtils/ticketFixtures';
import { CHOSEN, setBooking } from '../../testUtils/bookingTestUtils';
import { buyTicket } from '../buyTicket';

vi.mock('~/lib/analytics', () => ({ track: vi.fn(), setAnalyticsUser: vi.fn() }));

beforeEach(() => {
  setSession('ann@mail.com');
  setBooking(CHOSEN);
  vi.mocked(track).mockClear();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('buyTicket', () => {
  it('buys the chosen seat for the logged-in user and tracks the purchase', async () => {
    const ticket = makeTicket();
    const fetchMock = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>(async () =>
      okResponse({ ticket }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const result = await buyTicket();

    expect(result).toEqual({ ok: true, data: ticket });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/tickets');
    expect(init?.method).toBe('POST');
    expect(JSON.parse(String(init?.body))).toEqual({ showId: 5, sessionId: CHOSEN.sessionId, seat: 'C6' });
    expect(track).toHaveBeenCalledWith('ticket_purchased', {
      showId: 5,
      showName: 'Dark',
      cinema: 'Aurora',
      date: '2026-12-16',
      time: '19:45',
      seat: 'C6',
    });
  });

  it('reports a refused seat', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal('fetch', vi.fn(async () => errorResponse(400, { error: 'Seat C6 is taken' })));

    expect(await buyTicket()).toEqual({ ok: false, error: 'Seat C6 is taken' });
    expect(track).toHaveBeenCalledWith('ticket_purchase_failed', { showId: 5, error: 'Seat C6 is taken' });
  });

  it('ends the session when the server no longer knows the user', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal('fetch', vi.fn(async () => errorResponse(401, { error: 'Log in to buy tickets' })));

    expect(await buyTicket()).toEqual({ ok: false, error: 'Please log in again' });
    expect(selectUserEmail(store.getState())).toBeNull();
  });

  it('does not call the server without a user or a seat', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    setBooking({ ...CHOSEN, seat: null });
    expect(await buyTicket()).toEqual({ ok: false, error: 'Choose a session and a seat first' });
    setSession(null);
    expect(await buyTicket()).toEqual({ ok: false, error: 'Log in to buy tickets' });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
