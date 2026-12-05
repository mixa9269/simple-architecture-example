import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FakeEventSource, stubEventSource } from '~/testUtils/eventSourceTestUtils';
import { startFeatureFlags } from '../startFeatureFlags';

beforeEach(() => stubEventSource());
afterEach(() => vi.unstubAllGlobals());

describe('startFeatureFlags', () => {
  it('opens the flags stream and returns stop, which closes it', () => {
    const result = startFeatureFlags();

    expect(FakeEventSource.last?.url).toMatch(/\/api\/feature-flags\/stream$/);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    result.data.stop();
    expect(FakeEventSource.last?.closed).toBe(true);
  });
});
