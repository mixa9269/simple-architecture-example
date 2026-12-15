import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../app';
import { clearCache } from '~/entities/cache';
import { clearTickets } from '~/entities/tickets';
import { makeTvmazeShow, okResponse } from '../testFixtures';

const app = createApp();
// Wednesday noon, local time: the 13:00 session of today is still on sale.
const NOW = new Date('2026-12-16T12:00:00');

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: NOW });
  clearCache();
  clearTickets();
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

describe('GET /api/booking/:showId', () => {
  it('answers the show and the cinemas with their halls and sessions on sale', async () => {
    const res = await request(app).get('/api/booking/7');

    expect(res.status).toBe(200);
    expect(res.body.show).toMatchObject({ id: 7, name: 'Show 7' });
    expect(res.body.cinemas.map((cinema: { id: string }) => cinema.id)).toEqual([
      'aurora',
      'galaxy',
      'loft',
    ]);
    const [aurora] = res.body.cinemas;
    expect(aurora.hall).toEqual({ rows: ['A', 'B', 'C', 'D', 'E', 'F'], seatsPerRow: 10 });
    // 3 days × 4 times = 12 sessions; none has started yet at noon.
    expect(aurora.sessions).toHaveLength(12);
    expect(aurora.sessions[0]).toEqual({
      id: 'aurora_2026-12-16_13:00',
      cinemaId: 'aurora',
      date: '2026-12-16',
      time: '13:00',
      takenSeats: ['A1', 'A2', 'C5', 'C6', 'E9'],
    });
  });

  it('answers 400 for a bad show id', async () => {
    expect((await request(app).get('/api/booking/abc')).status).toBe(400);
  });
});
