import { afterEach, describe, expect, it, vi } from 'vitest';
import { selectUserEmail } from '~/entities/session/sessionSlice';
import { store } from '~/entities/store';
import { track } from '~/lib/analytics';
import { errorResponse, okResponse } from '~/testUtils/fixtures';
import { setSession } from '~/testUtils/storeTestUtils';
import { makeTicket } from '~/modules/tickets/testUtils/ticketFixtures';
import { loadMyTickets } from '../loadMyTickets';

vi.mock('~/lib/analytics', () => ({ track: vi.fn(), setAnalyticsUser: vi.fn() }));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('loadMyTickets', () => {
  it("loads the user's tickets and tracks how many there are", async () => {
    setSession('ann@mail.com');
    const tickets = [makeTicket()];
    const fetchMock = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>(async () =>
      okResponse({ tickets }),
    );
    vi.stubGlobal('fetch', fetchMock);

    expect(await loadMyTickets(new AbortController().signal)).toEqual({ ok: true, data: tickets });
    expect(fetchMock.mock.calls[0][1]?.headers).toEqual({ 'X-User-Email': 'ann@mail.com' });
    expect(track).toHaveBeenCalledWith('tickets_opened', { count: 1 });
  });

  it('ends the session when the server no longer knows the user', async () => {
    setSession('ann@mail.com');
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal('fetch', vi.fn(async () => errorResponse(401)));

    expect(await loadMyTickets(new AbortController().signal)).toEqual({
      ok: false,
      error: 'Please log in again',
    });
    expect(selectUserEmail(store.getState())).toBeNull();
  });

  it('asks a guest to log in', async () => {
    setSession(null);
    expect(await loadMyTickets(new AbortController().signal)).toEqual({
      ok: false,
      error: 'Log in to see your tickets',
    });
  });
});
