import { act, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { okResponse } from '~/testUtils/fixtures';
import { renderHookInRouter, setSession } from '~/testUtils/storeTestUtils';
import { makeTicket } from '~/modules/tickets/testUtils/ticketFixtures';
import { usePresenter } from '../usePresenter';

vi.mock('~/lib/analytics', () => ({ track: vi.fn(), setAnalyticsUser: vi.fn() }));

afterEach(() => vi.unstubAllGlobals());

describe('MyTickets usePresenter', () => {
  it('asks a guest to log in and come back', () => {
    setSession(null);
    const { result } = renderHookInRouter(() => usePresenter(), '/tickets');
    expect(result.current.isGuest).toBe(true);

    act(() => result.current.onLogIn());
    expect(result.current.location).toMatchObject({ pathname: '/login', state: { from: '/tickets' } });
  });

  it('loads the tickets of the user, and again for another user', async () => {
    setSession('ann@mail.com');
    const fetchMock = vi.fn(async () => okResponse({ tickets: [makeTicket()] }));
    vi.stubGlobal('fetch', fetchMock);
    const { result } = renderHookInRouter(() => usePresenter(), '/tickets');
    expect(result.current.isLoading).toBe(true);

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.tickets).toHaveLength(1);

    fetchMock.mockImplementation(async () => okResponse({ tickets: [] }));
    act(() => setSession('bob@mail.com'));
    expect(result.current).toMatchObject({ isLoading: true, tickets: [] });
    await waitFor(() => expect(result.current.isEmpty).toBe(true));
  });
});
