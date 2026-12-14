import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AnalyticsEvent } from '~types/analytics';
import { connectAnalytics, setAnalyticsUser, track } from '..';

let stop: (() => void) | undefined;

const connect = (ok = true) => {
  const send = vi.fn(async (events: AnalyticsEvent[]) => ok && events.length > 0);
  stop = connectAnalytics({ send });
  return send;
};

const names = (send: ReturnType<typeof connect>, call = 0) =>
  send.mock.calls[call][0].map((event) => event.name);

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-12-13T10:00:00Z'));
});

afterEach(() => {
  stop?.();
  stop = undefined;
  vi.useRealTimers();
});

describe('analytics', () => {
  it('sends the events in one batch a few seconds after the first one', async () => {
    const send = connect();
    track('search_submitted', { query: 'house' });
    track('genre_selected', { query: 'house', genre: 'Drama' });
    expect(send).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(3000);
    expect(send).toHaveBeenCalledOnce();
    expect(names(send)).toEqual(['search_submitted', 'genre_selected']);
  });

  it('stamps the time, the visit and the user of that moment', async () => {
    const send = connect();
    track('page_viewed', { path: '/' });
    setAnalyticsUser('ann@mail.com');
    track('login_succeeded', {});

    await vi.advanceTimersByTimeAsync(3000);
    const [opened, loggedIn] = send.mock.calls[0][0];
    expect(opened).toMatchObject({ user: null, at: Date.parse('2026-12-13T10:00:00Z') });
    expect(loggedIn.user).toBe('ann@mail.com');
    expect(loggedIn.visitId).toBe(opened.visitId);
  });

  it('keeps what was tracked before the sender is connected', async () => {
    track('page_viewed', { path: '/' });
    const send = connect();

    await vi.advanceTimersByTimeAsync(3000);
    expect(names(send)).toEqual(['page_viewed']);
  });

  it('sends a full batch of 20 at once', async () => {
    const send = connect();
    for (let page = 1; page <= 20; page += 1) track('page_changed', { query: 'house', page });

    await vi.advanceTimersByTimeAsync(0);
    expect(send).toHaveBeenCalledOnce();
    expect(send.mock.calls[0][0]).toHaveLength(20);
  });

  it('tries again with the same events after a failed send', async () => {
    const send = connect(false);
    track('search_cleared', {});

    await vi.advanceTimersByTimeAsync(3000);
    await vi.advanceTimersByTimeAsync(3000);
    expect(send).toHaveBeenCalledTimes(2);
    expect(names(send, 1)).toEqual(['search_cleared']);
  });

  it('sends what is waiting when the page is hidden', async () => {
    const send = connect();
    track('favorites_opened', { count: 2 });

    window.dispatchEvent(new Event('pagehide'));
    await vi.advanceTimersByTimeAsync(0);
    expect(names(send)).toEqual(['favorites_opened']);
  });
});
