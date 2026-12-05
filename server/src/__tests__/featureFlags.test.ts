import type { AddressInfo } from 'node:net';
import request from 'supertest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../app';
import { resetFeatureFlags } from '~/entities/featureFlags';
import { listFlagSubscribers } from '~/entities/flagSubscribers';

const app = createApp();

afterEach(() => {
  resetFeatureFlags();
});

describe('GET /api/feature-flags', () => {
  it('lists every flag with its default', async () => {
    const res = await request(app).get('/api/feature-flags');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ flags: { showCardRows: false } });
  });

  it('sets a flag from the address bar', async () => {
    const on = await request(app).get('/api/feature-flags/showCardRows/set?value=on');
    expect(on.body).toEqual({ flags: { showCardRows: true } });

    const off = await request(app).get('/api/feature-flags/showCardRows/set?value=0');
    expect(off.body).toEqual({ flags: { showCardRows: false } });
  });

  it('answers 400 for a bad value and 404 for an unknown flag', async () => {
    const bad = await request(app).get('/api/feature-flags/showCardRows/set?value=maybe');
    expect(bad.status).toBe(400);

    const unknown = await request(app).get('/api/feature-flags/nope/set?value=true');
    expect(unknown.status).toBe(404);
    expect(unknown.body).toEqual({ error: 'Unknown feature flag "nope"' });
  });
});

describe('GET /api/feature-flags/stream', () => {
  it('sends the flags at once and again after a change, and forgets a closed stream', async () => {
    const server = app.listen(0);
    const { port } = server.address() as AddressInfo;
    const base = `http://localhost:${port}/api/feature-flags`;
    const controller = new AbortController();

    const res = await fetch(`${base}/stream`, { signal: controller.signal });
    expect(res.headers.get('content-type')).toBe('text/event-stream');
    const reader = res.body!.getReader();
    const decoder = new TextDecoder();
    const nextEvent = async () => decoder.decode((await reader.read()).value);

    expect(await nextEvent()).toBe('event: flags\ndata: {"flags":{"showCardRows":false}}\n\n');
    await fetch(`${base}/showCardRows/set?value=true`);
    expect(await nextEvent()).toBe('event: flags\ndata: {"flags":{"showCardRows":true}}\n\n');

    controller.abort();
    await vi.waitFor(() => expect(listFlagSubscribers()).toEqual([]));
    await new Promise((resolve) => server.close(resolve));
  });
});
