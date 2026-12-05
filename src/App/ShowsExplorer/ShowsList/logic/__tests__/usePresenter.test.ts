import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { connectFeatureFlags } from '~/lib/featureFlags';
import { emitFlags, stubEventSource } from '~/testUtils/eventSourceTestUtils';
import { FOREST_SHOWS, fakeShowsPage, setSearch } from '../../../testUtils/searchTestUtils';
import { resetSearch } from '../../../tasks/resetSearch';
import { usePresenter } from '../usePresenter';

beforeEach(() => {
  resetSearch();
  stubEventSource();
  connectFeatureFlags('/api/feature-flags/stream');
});

afterEach(() => {
  emitFlags({});
  vi.unstubAllGlobals();
});

describe('ShowsList usePresenter', () => {
  it('is hidden with nothing to show', () => {
    const { result } = renderHook(() => usePresenter());
    expect(result.current.isHidden).toBe(true);
  });

  it('switches the cards to rows when the server turns on showCardRows', () => {
    setSearch({ query: 'forest', page: fakeShowsPage('forest', FOREST_SHOWS) });
    const { result } = renderHook(() => usePresenter());
    expect(result.current).toMatchObject({ isHidden: false, isRows: false });

    act(() => emitFlags({ showCardRows: true }));
    expect(result.current.isRows).toBe(true);
  });
});
