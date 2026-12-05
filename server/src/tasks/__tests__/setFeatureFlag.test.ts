import { afterEach, describe, expect, it, vi } from 'vitest';
import { listFeatureFlags, resetFeatureFlags } from '~/entities/featureFlags';
import { clearFlagSubscribers } from '~/entities/flagSubscribers';
import { setFeatureFlag } from '../setFeatureFlag';
import { subscribeToFeatureFlags } from '../subscribeToFeatureFlags';

afterEach(() => {
  resetFeatureFlags();
  clearFlagSubscribers();
});

describe('setFeatureFlag', () => {
  it('turns a known flag on and answers with all flags', () => {
    expect(setFeatureFlag('showCardRows', true)).toEqual({
      ok: true,
      data: { flags: { showCardRows: true } },
    });
    expect(listFeatureFlags()).toEqual({ showCardRows: true });
  });

  it('refuses an unknown flag without creating it', () => {
    const result = setFeatureFlag('noSuchFlag', true);

    expect(result).toMatchObject({ ok: false, error: { kind: 'not-found' } });
    expect(listFeatureFlags()).toEqual({ showCardRows: false });
  });

  it('tells every subscriber: the current flags at once, then each change', () => {
    const first = vi.fn();
    const second = vi.fn();
    subscribeToFeatureFlags(first);
    const stopSecond = subscribeToFeatureFlags(second);
    expect(first).toHaveBeenLastCalledWith({ showCardRows: false });

    stopSecond();
    setFeatureFlag('showCardRows', true);

    expect(first).toHaveBeenLastCalledWith({ showCardRows: true });
    expect(second).toHaveBeenCalledTimes(1);
  });
});
