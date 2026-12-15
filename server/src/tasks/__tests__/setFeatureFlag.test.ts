import { afterEach, describe, expect, it, vi } from 'vitest';
import { listFeatureFlags, resetFeatureFlags } from '~/entities/featureFlags';
import { clearServerEventSubscribers } from '~/entities/serverEventSubscribers';
import { setFeatureFlag } from '../setFeatureFlag';
import { subscribeToServerEvents } from '../subscribeToServerEvents';

afterEach(() => {
  resetFeatureFlags();
  clearServerEventSubscribers();
});

describe('setFeatureFlag', () => {
  it('turns a known flag on and answers with all flags', () => {
    expect(setFeatureFlag('showCardRows', true)).toEqual({
      ok: true,
      data: { flags: { showCardRows: true, ticketBooking: false } },
    });
    expect(listFeatureFlags()).toEqual({ showCardRows: true, ticketBooking: false });
  });

  it('refuses an unknown flag without creating it', () => {
    const result = setFeatureFlag('noSuchFlag', true);

    expect(result).toMatchObject({ ok: false, error: { kind: 'not-found' } });
    expect(listFeatureFlags()).toEqual({ showCardRows: false, ticketBooking: false });
  });

  it('tells every subscriber: the current flags at once, then each change', () => {
    const first = vi.fn();
    const second = vi.fn();
    subscribeToServerEvents(first);
    const stopSecond = subscribeToServerEvents(second);
    expect(first).toHaveBeenLastCalledWith({ type: 'feature-flags', flags: { showCardRows: false, ticketBooking: false } });

    stopSecond();
    setFeatureFlag('showCardRows', true);

    expect(first).toHaveBeenLastCalledWith({ type: 'feature-flags', flags: { showCardRows: true, ticketBooking: false } });
    expect(second).toHaveBeenCalledTimes(1);
  });
});
