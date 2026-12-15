import { act } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { track } from '~/lib/analytics';
import { errorResponse, makeShow, okResponse } from '~/testUtils/fixtures';
import { renderHookWithStore, setFavorites, setSession } from '~/testUtils/storeTestUtils';
import { usePresenter } from '../usePresenter';

vi.mock('@mantine/notifications', () => ({ notifications: { show: vi.fn() } }));
vi.mock('~/lib/analytics', () => ({ track: vi.fn(), setAnalyticsUser: vi.fn() }));

const show = makeShow({ id: 5, name: 'Dark' });
const render = () => renderHookWithStore(() => usePresenter({ show }));
const SHOW = { showId: 5, showName: 'Dark' };

beforeEach(() => {
  setFavorites([]);
  vi.mocked(track).mockClear();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('FavoriteStar tracking', () => {
  it('tracks an added and a removed favorite', async () => {
    setSession('ann@mail.com');
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce(okResponse({ show, isFavorite: true, favorites: [show] }))
        .mockResolvedValueOnce(okResponse({ show, isFavorite: false, favorites: [] })),
    );
    const { result } = render();

    await act(() => result.current.onToggle());
    await act(() => result.current.onToggle());

    expect(vi.mocked(track).mock.calls).toEqual([
      ['favorite_added', SHOW],
      ['favorite_removed', SHOW],
    ]);
  });

  it('tracks a failed toggle and a guest sent to log in', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    setSession('ann@mail.com');
    vi.stubGlobal('fetch', vi.fn(async () => errorResponse(500, { error: 'Something went wrong' })));
    const member = render();
    await act(() => member.result.current.onToggle());

    setSession(null);
    const guest = render();
    act(() => guest.result.current.onToggle());

    expect(vi.mocked(track).mock.calls).toEqual([
      ['favorite_failed', { ...SHOW, error: 'Something went wrong' }],
      ['favorite_login_required', SHOW],
    ]);
  });
});
