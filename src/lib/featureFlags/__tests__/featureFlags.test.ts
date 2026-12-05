import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FakeEventSource, emitFlags, stubEventSource } from '~/testUtils/eventSourceTestUtils';
import { connectFeatureFlags, getFeatureFlag, useFeatureFlag } from '..';

let disconnect = () => {};

beforeEach(() => {
  stubEventSource();
  disconnect = connectFeatureFlags('/api/feature-flags/stream');
});

afterEach(() => {
  emitFlags({});
  disconnect();
  vi.unstubAllGlobals();
});

describe('lib/featureFlags', () => {
  it('opens the stream and keeps every flag off until the first event', () => {
    expect(FakeEventSource.last?.url).toBe('/api/feature-flags/stream');
    expect(getFeatureFlag('showCardRows')).toBe(false);
  });

  it('re-renders a component when the server switches the flag', () => {
    const { result } = renderHook(() => useFeatureFlag('showCardRows'));
    expect(result.current).toBe(false);

    act(() => emitFlags({ showCardRows: true }));
    expect(result.current).toBe(true);
    expect(getFeatureFlag('showCardRows')).toBe(true);

    act(() => emitFlags({ showCardRows: false }));
    expect(result.current).toBe(false);
  });

  it('skips a malformed event and closes the stream on disconnect', () => {
    emitFlags({ showCardRows: true });
    FakeEventSource.last?.emit('flags', 'not json');
    expect(getFeatureFlag('showCardRows')).toBe(true);

    disconnect();
    expect(FakeEventSource.last?.closed).toBe(true);
  });

  it('does nothing where EventSource is missing', () => {
    vi.stubGlobal('EventSource', undefined);
    expect(() => connectFeatureFlags('/stream')()).not.toThrow();
  });
});
