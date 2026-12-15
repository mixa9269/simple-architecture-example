import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../app';
import { clearCache } from '~/entities/cache';
import { clearTickets } from '~/entities/tickets';
import { clearUsers } from '~/entities/users';
import { makeTvmazeShow, okResponse } from '../testFixtures';

const app = createApp();
const ANN = 'ann@mail.com';
const BOB = 'bob@mail.com';
// Wednesday noon, local time: the 13:00 session of today is still on sale.
const NOW = new Date('2026-12-16T12:00:00');

const logIn = (email: string) => request(app).post('/api/login').send({ email });
const buy = (email: string | null, body: object) => {
  const req = request(app).post('/api/tickets').send(body);
  return email ? req.set('X-User-Email', email) : req;
};
const list = (email: string) => request(app).get('/api/tickets').set('X-User-Email', email);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: NOW });
  clearCache();
  clearTickets();
  clearUsers();
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      const id = Number(url.split('/').pop());
      return okResponse(makeTvmazeShow({ id, name: `Show ${id}` }));
    }),
  );
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('/api/tickets', () => {
  const ticket = { showId: 7, sessionId: 'aurora_2026-12-17_19:45', seat: 'D4' };

  it('needs a user that has logged in', async () => {
    expect((await buy(null, ticket)).status).toBe(401);
    expect((await buy(BOB, ticket)).status).toBe(401);
    expect((await request(app).get('/api/tickets')).status).toBe(401);
  });

  it('sells a free seat once: then it is taken for everyone', async () => {
    await logIn(ANN);
    await logIn(BOB);

    const res = await buy(ANN, ticket);
    expect(res.status).toBe(200);
    expect(res.body.ticket).toMatchObject({
      show: { id: 7 },
      cinema: { id: 'aurora', name: 'Aurora' },
      date: '2026-12-17',
      time: '19:45',
      seat: 'D4',
    });

    expect((await buy(BOB, ticket)).body).toEqual({ error: 'Seat D4 is taken' });
    const options = await request(app).get('/api/booking/7');
    const session = options.body.cinemas[0].sessions.find(
      (item: { id: string }) => item.id === ticket.sessionId,
    );
    expect(session.takenSeats).toContain('D4');
  });

  it('refuses a made-up session, a past session, a seat out of the hall or sold elsewhere', async () => {
    await logIn(ANN);

    expect((await buy(ANN, { ...ticket, sessionId: 'nowhere_2026-12-17_19:45' })).status).toBe(400);
    expect((await buy(ANN, { ...ticket, sessionId: 'aurora_2026-12-16_10:00' })).status).toBe(400);
    expect((await buy(ANN, { ...ticket, seat: 'Z1' })).status).toBe(400);
    expect((await buy(ANN, { ...ticket, seat: 'D04' })).status).toBe(400);
    expect((await buy(ANN, { ...ticket, seat: 'A1' })).body).toEqual({ error: 'Seat A1 is taken' });
    expect((await buy(ANN, { showId: 7 })).status).toBe(400);
  });

  it('lists only the user’s own upcoming tickets, earliest first, after a new login too', async () => {
    await logIn(ANN);
    await logIn(BOB);
    await buy(ANN, ticket);
    await buy(ANN, { ...ticket, sessionId: 'loft_2026-12-16_16:30', seat: 'A1' });
    await buy(BOB, { ...ticket, seat: 'D5' });

    await logIn(ANN);
    const res = await list(ANN);
    expect(res.body.tickets.map((item: { seat: string; date: string }) => item.date)).toEqual([
      '2026-12-16',
      '2026-12-17',
    ]);
    expect((await list(BOB)).body.tickets).toHaveLength(1);

    // The 16:30 session has started: it is no longer upcoming.
    vi.setSystemTime(new Date('2026-12-16T17:00:00'));
    expect((await list(ANN)).body.tickets.map((item: { seat: string }) => item.seat)).toEqual(['D4']);
  });
});
