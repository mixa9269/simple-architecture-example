import { notifications } from '@mantine/notifications';
import { act } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { track } from '~/lib/analytics';
import { setFeatureFlags } from '~/lib/featureFlags';
import { makeShow } from '~/testUtils/fixtures';
import { renderHookInRouter, setSession } from '~/testUtils/storeTestUtils';
import { usePresenter } from '../usePresenter';

vi.mock('@mantine/notifications', () => ({ notifications: { show: vi.fn() } }));
vi.mock('~/lib/analytics', () => ({ track: vi.fn(), setAnalyticsUser: vi.fn() }));

const show = makeShow({ id: 5, name: 'Dark' });
const render = () => renderHookInRouter(() => usePresenter({ show }), '/?q=dark');

beforeEach(() => {
  setFeatureFlags({ ticketBooking: true });
  vi.mocked(track).mockClear();
});

afterEach(() => setFeatureFlags({}));

describe('BuyTicketButton usePresenter', () => {
  it('is hidden while the server keeps ticketBooking off, and shows up live', () => {
    setFeatureFlags({});
    const { result } = render();
    expect(result.current.isVisible).toBe(false);

    act(() => setFeatureFlags({ ticketBooking: true }));
    expect(result.current.isVisible).toBe(true);
    expect(result.current.label).toBe('Buy a ticket for Dark');
  });

  it('opens the booking flow for a logged-in user', () => {
    setSession('ann@mail.com');
    const { result } = render();

    act(() => result.current.onBuy());

    expect(result.current.location.pathname).toBe('/book/5');
    expect(track).toHaveBeenCalledWith('ticket_booking_started', { showId: 5, showName: 'Dark' });
  });

  it('sends a guest to log in first, then into the flow', () => {
    setSession(null);
    const { result } = render();

    act(() => result.current.onBuy());

    expect(result.current.location.pathname).toBe('/login');
    expect(result.current.location.state).toEqual({ from: '/book/5' });
    expect(track).toHaveBeenCalledWith('ticket_login_required', { showId: 5, showName: 'Dark' });
    expect(notifications.show).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'Log in to buy tickets' }),
    );
  });
});
