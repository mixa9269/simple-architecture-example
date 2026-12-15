import { notifications } from '@mantine/notifications';
import { act } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { errorResponse, okResponse } from '~/testUtils/fixtures';
import { setSession } from '~/testUtils/storeTestUtils';
import { makeTicket } from '~/modules/tickets/testUtils/ticketFixtures';
import { CHOSEN, renderHookInFlow, setBooking } from '../../../../testUtils/bookingTestUtils';
import { usePresenter } from '../usePresenter';

vi.mock('@mantine/notifications', () => ({ notifications: { show: vi.fn() } }));
vi.mock('~/lib/analytics', () => ({ track: vi.fn(), setAnalyticsUser: vi.fn() }));

const render = () => renderHookInFlow(() => usePresenter(), '/book/5/summary');

beforeEach(() => {
  setSession('ann@mail.com');
  setBooking(CHOSEN);
  vi.mocked(notifications.show).mockClear();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('SummaryStep usePresenter', () => {
  it('shows every choice in words', () => {
    expect(render().result.current.details).toEqual([
      { label: 'Show', value: 'Dark' },
      { label: 'Cinema', value: 'Aurora, 12 Riverside Ave' },
      { label: 'Time', value: 'Wed, 16 Dec · 19:45' },
      { label: 'Seat', value: 'C6' },
    ]);
  });

  it('buys the ticket and opens the user tickets', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => okResponse({ ticket: makeTicket() })));
    const { result } = render();

    await act(() => result.current.onBuy());

    expect(result.current.location.pathname).toBe('/tickets');
    expect(notifications.show).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Ticket bought', message: 'Dark, seat C6' }),
    );
  });

  it('stays on the summary when the seat was taken meanwhile', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal('fetch', vi.fn(async () => errorResponse(400, { error: 'Seat C6 is taken' })));
    const { result } = render();

    await act(() => result.current.onBuy());

    expect(result.current.location.pathname).toBe('/book/5/summary');
    expect(result.current.isBuying).toBe(false);
    expect(notifications.show).toHaveBeenCalledWith(
      expect.objectContaining({ color: 'red', message: 'Seat C6 is taken' }),
    );
  });
});
