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

  it('tells the steps of buying a ticket and the pages of the flow', () => {
    const bought = { showId: 5, showName: 'Dark', cinema: 'Aurora', date: '2026-12-16', time: '19:45', seat: 'C6' };
    expect(describeEvent(event('ticket_purchased', bought))).toEqual({
      title: 'Bought a ticket for “Dark”',
      details: 'Aurora, 2026-12-16 at 19:45, seat C6',
      color: 'teal',
    });
    expect(describeEvent(event('tickets_opened', { count: 2 })).title).toBe('Saw 2 upcoming shows');
    expect(describeEvent(event('page_viewed', { path: '/book/5' })).title).toBe('Opened the booking flow');
    expect(describeEvent(event('page_viewed', { path: '/book/5/seat' })).title).toBe(
      'Opened the booking step "seat"',
    );
  });

  it('still shows an action it does not know', () => {
    const unknown = { ...event('search_cleared', {}), name: 'video_played' } as unknown as AnalyticsEvent;
    expect(describeEvent(unknown)).toEqual({ title: 'Unknown action video_played', color: 'gray' });
  });
});
