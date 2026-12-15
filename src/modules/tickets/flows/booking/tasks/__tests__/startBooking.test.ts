import { afterEach, describe, expect, it, vi } from 'vitest';
import { errorResponse, okResponse } from '~/testUtils/fixtures';
import { OPTIONS, setBooking } from '../../testUtils/bookingTestUtils';
import { bookingStore, EMPTY_BOOKING } from '../../entities/bookingStore';
import { resetBooking } from '../resetBooking';
import { startBooking } from '../startBooking';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  resetBooking();
});

describe('startBooking', () => {
  it('forgets earlier choices and loads what can be booked for the show', async () => {
    setBooking({ cinemaId: 'aurora' });
    const fetchMock = vi.fn(async () => okResponse(OPTIONS));
    vi.stubGlobal('fetch', fetchMock);

    const promise = startBooking(5, new AbortController().signal);
    expect(bookingStore.getState()).toMatchObject({ status: 'loading', cinemaId: null });
    const result = await promise;

    expect(fetchMock.mock.calls[0]).toEqual(['/api/booking/5', expect.anything()]);
    expect(result).toEqual({ ok: true, data: OPTIONS });
    expect(bookingStore.getState()).toMatchObject({ showId: 5, options: OPTIONS, status: 'ready' });
  });

  it('keeps the error for the screen', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal('fetch', vi.fn(async () => errorResponse(404, { error: 'Show not found' })));

    const result = await startBooking(5, new AbortController().signal);

    expect(result).toEqual({ ok: false, error: 'Show not found' });
    expect(bookingStore.getState()).toMatchObject({ status: 'error', error: 'Show not found' });
  });

  it('leaves the store alone when the flow was left meanwhile', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => okResponse(OPTIONS)));
    const controller = new AbortController();
    const promise = startBooking(5, controller.signal);
    controller.abort();
    resetBooking();
    await promise;
    expect(bookingStore.getState()).toEqual(EMPTY_BOOKING);
  });
});
