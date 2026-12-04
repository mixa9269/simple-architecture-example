import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  FOREST_SHOWS,
  fakeShowsPage,
  setSearch,
  stubShowsApi,
} from '../../../testUtils/searchTestUtils';
import { resetSearch } from '../../../tasks/resetSearch';
import { usePresenter } from '../usePresenter';

const params = { query: 'forest', genre: null, page: 1 };

beforeEach(() => {
  resetSearch();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('GenreChips usePresenter', () => {
  it('is hidden until there are results with genres', () => {
    const { result } = renderHook(() => usePresenter());
    expect(result.current.isHidden).toBe(true);
  });

  it('adds "All" in front of the genres and selects it without a genre', () => {
    setSearch({ query: 'forest', params, page: fakeShowsPage('forest', FOREST_SHOWS) });
    const { result } = renderHook(() => usePresenter());

    expect(result.current.isHidden).toBe(false);
    expect(result.current.items.map((item) => item.label)).toEqual(['All', 'Comedy', 'Drama']);
    expect(result.current.value).toBe('__all__');
  });

  it('selects a genre at once and loads it from page 1', async () => {
    const fetchMock = stubShowsApi({ forest: FOREST_SHOWS });
    setSearch({ query: 'forest', params, page: fakeShowsPage('forest', FOREST_SHOWS) });
    const { result } = renderHook(() => usePresenter());

    act(() => {
      result.current.onChange('Drama');
    });
    expect(result.current.value).toBe('Drama');
    await act(async () => {});

    expect(fetchMock.mock.calls[0][0]).toBe('/api/shows?q=forest&genre=Drama');
    expect(result.current.value).toBe('Drama');
  });
});
