import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import { createApp } from '../app';
import { resetFeatureFlags } from '~/entities/featureFlags';

const app = createApp();

afterEach(() => {
  resetFeatureFlags();
});

describe('GET /api/feature-flags', () => {
  it('lists every flag with its default', async () => {
    const res = await request(app).get('/api/feature-flags');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ flags: { showCardRows: false, ticketBooking: false } });
  });

  it('sets a flag from the address bar', async () => {
    const on = await request(app).get('/api/feature-flags/showCardRows/set?value=on');
    expect(on.body).toEqual({ flags: { showCardRows: true, ticketBooking: false } });

    const off = await request(app).get('/api/feature-flags/showCardRows/set?value=0');
    expect(off.body).toEqual({ flags: { showCardRows: false, ticketBooking: false } });
  });

  it('answers 400 for a bad value and 404 for an unknown flag', async () => {
    const bad = await request(app).get('/api/feature-flags/showCardRows/set?value=maybe');
    expect(bad.status).toBe(400);

    const unknown = await request(app).get('/api/feature-flags/nope/set?value=true');
    expect(unknown.status).toBe(404);
    expect(unknown.body).toEqual({ error: 'Unknown feature flag "nope"' });
  });

  it('has no stream of its own: live changes go over /api/events', async () => {
    const res = await request(app).get('/api/feature-flags/stream');
    expect(res.status).toBe(404);
  });
});
