import { renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { errorResponse, okResponse } from '~/testUtils/fixtures';
import { usePresenter } from '../usePresenter';

const HISTORY = {
  user: { key: 'ann@mail.com', email: 'ann@mail.com', eventCount: 1, lastAt: 1 },
  events: [{ name: 'login_succeeded', props: {}, at: 1, visitId: 'v1', user: 'ann@mail.com' }],
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('UserHistory usePresenter', () => {
  it('loads the history of the user on mount', async () => {
    const fetchMock = vi.fn(async () => okResponse(HISTORY));
    vi.stubGlobal('fetch', fetchMock);

    const { result } = renderHook(() => usePresenter({ userKey: 'ann@mail.com' }));
    expect(result.current.isLoading).toBe(true);
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(fetchMock).toHaveBeenCalledWith('/api/analytics/users/ann%40mail.com/events', expect.anything());
    expect(result.current).toMatchObject({ title: 'ann@mail.com', summary: '1 action, oldest first' });
    expect(result.current.visits[0].items[0].title).toBe('Logged in');
  });

  it('shows the error of a user without events', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal('fetch', vi.fn(async () => errorResponse(404, { error: 'No analytics for this user' })));

    const { result } = renderHook(() => usePresenter({ userKey: 'nobody@mail.com' }));
    await waitFor(() => expect(result.current.error).toBe('No analytics for this user'));
    expect(result.current.visits).toEqual([]);
  });
});
