import { act, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { okResponse } from '~/testUtils/fixtures';
import { setSession } from '~/testUtils/storeTestUtils';
import { CHOSEN, OPTIONS, renderHookInFlow, setBooking } from '../../../../testUtils/bookingTestUtils';
import { bookingStore, EMPTY_BOOKING } from '../../../../entities/bookingStore';
import { usePresenter } from '../usePresenter';

vi.mock('~/lib/analytics', () => ({ track: vi.fn(), setAnalyticsUser: vi.fn() }));

beforeEach(() => {
  setSession('ann@mail.com');
  vi.stubGlobal('fetch', vi.fn(async () => okResponse(OPTIONS)));
});

afterEach(() => vi.unstubAllGlobals());

describe('BookingLayout usePresenter', () => {
  it('loads what can be booked and shows the first step', async () => {
    const { result } = renderHookInFlow(() => usePresenter(), '/book/5/cinema');

    await waitFor(() => expect(result.current.status).toBe('ready'));
    expect(result.current).toMatchObject({ redirect: null, title: 'Tickets for Dark', active: 0 });
  });

  it('starts again from the first step after a reload in the middle', () => {
    const { result } = renderHookInFlow(() => usePresenter(), '/book/5/seat');
    expect(result.current.redirect).toEqual({ to: '/book/5/cinema' });
  });

  it('opens a step whose earlier choices are made, and goes back by the stepper', () => {
    const { result } = renderHookInFlow(() => usePresenter(), '/book/5/summary');
    setBooking(CHOSEN); // the choices made before (the effect reset them on mount)
    expect(result.current).toMatchObject({ redirect: null, active: 3 });

    act(() => result.current.onStepClick(1));
    expect(result.current.location.pathname).toBe('/book/5/session');
  });

  it('sends a guest to log in and back into the flow', () => {
    setSession(null);
    const { result } = renderHookInFlow(() => usePresenter(), '/book/5/cinema');
    expect(result.current.redirect).toEqual({ to: '/login', state: { from: '/book/5/cinema' } });
  });

  it('sends an unknown show home and forgets the choices on leaving', () => {
    expect(renderHookInFlow(() => usePresenter(), '/book/abc').result.current.redirect).toEqual({ to: '/' });

    const { unmount } = renderHookInFlow(() => usePresenter(), '/book/5/cinema');
    setBooking(CHOSEN);
    unmount();
    expect(bookingStore.getState()).toEqual(EMPTY_BOOKING);
  });
});
