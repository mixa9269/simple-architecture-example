import { afterEach, describe, expect, it, vi } from 'vitest';
import type { AnalyticsEvent } from '~types/analytics';
import { okResponse } from '~/testUtils/fixtures';
import { api } from '../api';

type FetchMock = (url: string, init?: RequestInit) => Promise<Response>;

const EVENT: AnalyticsEvent = {
  name: 'page_viewed',
  props: { path: '/' },
  at: 1,
  visitId: 'v1',
  user: null,
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('api.analytics', () => {
  it('sends a batch with POST that may outlive the page', async () => {
    const fetchMock = vi.fn<FetchMock>(async () => okResponse({ received: 1 }));
    vi.stubGlobal('fetch', fetchMock);

    expect(await api.analytics.send([EVENT])).toEqual({ received: 1 });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/analytics/events');
    expect(init).toMatchObject({ method: 'POST', keepalive: true });
    expect(JSON.parse(String(init?.body))).toEqual({ events: [EVENT] });
  });

  it('lists the users and loads the history of one by its key', async () => {
    const fetchMock = vi.fn<FetchMock>(async () => okResponse({}));
    vi.stubGlobal('fetch', fetchMock);

    await api.analytics.users();
    await api.analytics.history('ann@mail.com');

    expect(fetchMock.mock.calls[0][0]).toBe('/api/analytics/users');
    expect(fetchMock.mock.calls[1][0]).toBe('/api/analytics/users/ann%40mail.com/events');
    expect(fetchMock.mock.calls[1][1]).not.toHaveProperty('keepalive');
  });
});
