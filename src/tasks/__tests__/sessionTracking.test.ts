import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { connectAnalytics, setAnalyticsUser, track } from '~/lib/analytics';
import { storage } from '~/lib/storage';
import { okResponse } from '~/testUtils/fixtures';
import { setSession } from '~/testUtils/storeTestUtils';
import { logOut } from '../logOut';
import { restoreSession } from '../restoreSession';
import { startAnalytics } from '../startAnalytics';

vi.mock('~/lib/analytics', () => ({
  connectAnalytics: vi.fn(),
  setAnalyticsUser: vi.fn(),
  track: vi.fn(),
}));

beforeEach(() => {
  localStorage.clear();
  setSession(null);
  vi.clearAllMocks();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('session tasks and analytics', () => {
  it('gives the restored user to the analytics', () => {
    storage.session.save('ann@mail.com');
    restoreSession();
    expect(setAnalyticsUser).toHaveBeenCalledWith('ann@mail.com');
  });

  it('tracks the logout as the user, then the next events are a guest’s', () => {
    setSession('ann@mail.com');
    logOut({ reason: 'expired' });

    expect(track).toHaveBeenCalledWith('logged_out', { reason: 'expired' });
    expect(vi.mocked(track).mock.invocationCallOrder[0]).toBeLessThan(
      vi.mocked(setAnalyticsUser).mock.invocationCallOrder[0],
    );
    expect(setAnalyticsUser).toHaveBeenCalledWith(null);
  });

  it('connects the analytics to the server: a batch goes out with POST', async () => {
    const fetchMock = vi.fn(async () => okResponse({ received: 1 }));
    vi.stubGlobal('fetch', fetchMock);
    startAnalytics();

    const { send } = vi.mocked(connectAnalytics).mock.calls[0][0];
    expect(await send([])).toBe(true);
    expect(fetchMock).toHaveBeenCalledWith('/api/analytics/events', expect.objectContaining({ method: 'POST' }));
  });
});
