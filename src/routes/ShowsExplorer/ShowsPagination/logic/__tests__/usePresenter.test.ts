import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  FOREST_SHOWS,
  PINE_SHOWS,
  fakeShowsPage,
  setSearch,
  stubShowsApi,
} from '../../../testUtils/searchTestUtils';
import { resetSearch } from '../../../tasks/resetSearch';
import { usePresenter } from '../usePresenter';

beforeEach(() => {
  resetSearch();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('ShowsPagination usePresenter', () => {
  it('is hidden for one page of results', () => {
    setSearch({ query: 'pine', page: fakeShowsPage('pine', PINE_SHOWS) });
    const { result } = renderHook(() => usePresenter());
    expect(result.current.isHidden).toBe(true);
  });

  it('switches the page at once and loads it with the query and genre from the store', async () => {
    const fetchMock = stubShowsApi({ forest: FOREST_SHOWS });
    const params = { query: 'forest', genre: 'Drama', page: 1 };
    setSearch({ query: 'forest', params, page: fakeShowsPage('forest', FOREST_SHOWS, 'Drama') });
    const { result } = renderHook(() => usePresenter());
    expect(result.current).toMatchObject({ isHidden: false, value: 1, total: 2 });

    act(() => {
      result.current.onChange(2);
    });
    expect(result.current.value).toBe(2);
    await act(async () => {});

    expect(fetchMock.mock.calls[0][0]).toBe('/api/shows?q=forest&genre=Drama&page=2');
    expect(result.current.value).toBe(2);
  });
});
