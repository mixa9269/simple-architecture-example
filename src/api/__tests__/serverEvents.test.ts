import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FakeEventSource, emitServerMessage, stubEventSource } from '~/testUtils/eventSourceTestUtils';
import { api } from '../api';

beforeEach(() => stubEventSource());
afterEach(() => vi.unstubAllGlobals());

describe('api.serverEvents.listen', () => {
  it('opens /api/events and passes each parsed message on', () => {
    const onMessage = vi.fn();
    api.serverEvents.listen(onMessage);
    expect(FakeEventSource.last?.url).toMatch(/\/api\/events$/);

    emitServerMessage({ type: 'feature-flags', flags: { showCardRows: true, ticketBooking: false } });
    expect(onMessage).toHaveBeenCalledWith({ type: 'feature-flags', flags: { showCardRows: true, ticketBooking: false } });
  });

  it('skips a malformed message and closes the stream on stop', () => {
    const onMessage = vi.fn();
    const stop = api.serverEvents.listen(onMessage);

    FakeEventSource.last?.emit('message', 'not json');
    expect(onMessage).not.toHaveBeenCalled();

    stop();
    expect(FakeEventSource.last?.closed).toBe(true);
  });

  it('does nothing where EventSource is missing', () => {
    vi.stubGlobal('EventSource', undefined);
    expect(() => api.serverEvents.listen(vi.fn())()).not.toThrow();
  });
});
