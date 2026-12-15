import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getFeatureFlag, setFeatureFlags } from '~/lib/featureFlags';
import { FakeEventSource, emitServerMessage, stubEventSource } from '~/testUtils/eventSourceTestUtils';
import { usePresenter } from '../usePresenter';

beforeEach(() => stubEventSource());

afterEach(() => {
  setFeatureFlags({});
  vi.unstubAllGlobals();
});

describe('ServerMessageListener usePresenter', () => {
  it('listens to /api/events while mounted and sorts each message', () => {
    const { unmount } = renderHook(() => usePresenter());
    expect(FakeEventSource.last?.url).toMatch(/\/api\/events$/);

    act(() => emitServerMessage({ type: 'feature-flags', flags: { showCardRows: true, ticketBooking: false } }));
    expect(getFeatureFlag('showCardRows')).toBe(true);

    unmount();
    expect(FakeEventSource.last?.closed).toBe(true);
  });
});
