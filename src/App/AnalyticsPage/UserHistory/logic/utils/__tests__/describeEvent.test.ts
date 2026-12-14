import { describe, expect, it } from 'vitest';
import type { AnalyticsEvent, AnalyticsEventName, AnalyticsEventProps } from '~types/analytics';
import { describeEvent } from '../describeEvent';

const event = <N extends AnalyticsEventName>(name: N, props: AnalyticsEventProps[N]) =>
  ({ name, props, at: 1, visitId: 'v1', user: null }) as AnalyticsEvent;

describe('describeEvent', () => {
  it('puts the search into words, with what the user got', () => {
    expect(describeEvent(event('search_submitted', { query: 'house' }))).toEqual({
      title: 'Searched for “house”',
      color: 'blue',
    });
    expect(
      describeEvent(
        event('search_completed', { query: 'house', genre: 'Drama', page: 2, total: 42, shown: 12 }),
      ),
    ).toEqual({ title: '42 shows found for “house”', details: '12 in Drama, page 2', color: 'gray' });
    expect(
      describeEvent(event('search_completed', { query: 'xqz', genre: null, page: 1, total: 0, shown: 0 })),
    ).toEqual({ title: 'Nothing found for “xqz”', color: 'orange' });
  });

  it('tells the favorites and the account apart', () => {
    expect(describeEvent(event('favorite_login_required', { showId: 1, showName: 'Fargo' }))).toEqual({
      title: 'Tried to add “Fargo” to favorites as a guest',
      details: 'sent to the login page',
      color: 'orange',
    });
    expect(describeEvent(event('logged_out', { reason: 'expired' })).title).toBe('Session expired');
    expect(describeEvent(event('page_viewed', { path: '/login' })).title).toBe(
      'Opened the login page',
    );
  });

  it('still shows an action it does not know', () => {
    const unknown = { ...event('search_cleared', {}), name: 'video_played' } as unknown as AnalyticsEvent;
    expect(describeEvent(unknown)).toEqual({ title: 'Unknown action video_played', color: 'gray' });
  });
});
