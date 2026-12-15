import type { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../app';
import { resetFeatureFlags } from '~/entities/featureFlags';
import { listServerEventSubscribers } from '~/entities/serverEventSubscribers';

const app = createApp();

afterEach(() => {
  resetFeatureFlags();
});

describe('GET /api/events', () => {
  it('sends the current state at once and every change, and forgets a closed stream', async () => {
    const server = app.listen(0);
    const { port } = server.address() as AddressInfo;
    const base = `http://localhost:${port}/api`;
    const controller = new AbortController();

    const res = await fetch(`${base}/events`, { signal: controller.signal });
    expect(res.headers.get('content-type')).toBe('text/event-stream');
    const reader = res.body!.getReader();
    const decoder = new TextDecoder();
    const nextEvent = async () => decoder.decode((await reader.read()).value);

    expect(await nextEvent()).toBe(
      'data: {"type":"feature-flags","flags":{"showCardRows":false,"ticketBooking":false}}\n\n',
    );
    await fetch(`${base}/feature-flags/showCardRows/set?value=true`);
    expect(await nextEvent()).toBe(
      'data: {"type":"feature-flags","flags":{"showCardRows":true,"ticketBooking":false}}\n\n',
    );

    controller.abort();
    await vi.waitFor(() => expect(listServerEventSubscribers()).toEqual([]));
    await new Promise((resolve) => server.close(resolve));
  });
});
