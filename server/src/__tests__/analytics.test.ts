import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import type { AnalyticsEvent } from '~types/analytics';
import { createApp } from '../app';
import { clearAnalyticsEvents } from '~/entities/analyticsEvents';
import { MAX_EVENTS_PER_USER } from '~/tasks/recordAnalyticsEvents';

const app = createApp();

const event = (at: number, user: string | null, query = 'house'): AnalyticsEvent => ({
  name: 'search_submitted',
  props: { query },
  at,
  visitId: 'visit-1',
  user,
});

const send = (events: unknown[]) => request(app).post('/api/analytics/events').send({ events });
const users = () => request(app).get('/api/analytics/users');
const history = (key: string) =>
  request(app).get(`/api/analytics/users/${encodeURIComponent(key)}/events`);

beforeEach(() => {
  clearAnalyticsEvents();
});

describe('POST /api/analytics/events', () => {
  it('records a batch', async () => {
    const res = await send([event(1, null), event(2, 'ann@mail.com')]);
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ received: 2 });
  });

  it('rejects an empty batch and a malformed event', async () => {
    expect((await send([])).status).toBe(400);
    expect((await send([{ ...event(1, null), name: 'Drop Table' }])).status).toBe(400);
    expect((await send([{ ...event(1, null), props: [] }])).status).toBe(400);
    expect((await users()).body.users[0].eventCount).toBe(0);
  });
});

describe('GET /api/analytics/users', () => {
  it('lists the anonymous group first, then the users by their last activity', async () => {
    await send([event(1, 'ann@mail.com'), event(5, 'bob@mail.com'), event(3, null)]);
    await send([event(9, ' Ann@Mail.com ')]);

    const res = await users();
    expect(res.status).toBe(200);
    expect(res.body.users).toEqual([
      { key: 'anonymous', email: null, eventCount: 1, lastAt: 3 },
      { key: 'ann@mail.com', email: 'ann@mail.com', eventCount: 2, lastAt: 9 },
      { key: 'bob@mail.com', email: 'bob@mail.com', eventCount: 1, lastAt: 5 },
    ]);
  });

  it('always has the anonymous group, even before any event', async () => {
    expect((await users()).body.users).toEqual([
      { key: 'anonymous', email: null, eventCount: 0, lastAt: null },
    ]);
  });
});

describe('GET /api/analytics/users/:key/events', () => {
  it('gives the history oldest first, with the normalized email', async () => {
    await send([event(3, 'ann@mail.com', 'c'), event(1, 'ANN@mail.com', 'a')]);
    await send([event(2, 'ann@mail.com', 'b')]);

    const res = await history('ann@mail.com');
    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({ email: 'ann@mail.com', eventCount: 3 });
    expect(res.body.events.map((e: AnalyticsEvent) => e.props)).toEqual([
      { query: 'a' },
      { query: 'b' },
      { query: 'c' },
    ]);
    expect(res.body.events.every((e: AnalyticsEvent) => e.user === 'ann@mail.com')).toBe(true);
  });

  it('gives the anonymous group, and 404 for a user without events', async () => {
    expect((await history('anonymous')).body.events).toEqual([]);
    expect((await history('nobody@mail.com')).status).toBe(404);
  });

  it(`keeps only the newest ${MAX_EVENTS_PER_USER} events of a user`, async () => {
    const all = Array.from({ length: MAX_EVENTS_PER_USER + 20 }, (_, at) => event(at, null));
    for (let start = 0; start < all.length; start += 50) await send(all.slice(start, start + 50));

    const { body } = await history('anonymous');
    expect(body.events).toHaveLength(MAX_EVENTS_PER_USER);
    expect(body.events[0].at).toBe(20);
  });
});
