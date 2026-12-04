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

const asked = { query: 'forest', genre: null, page: 1 };
const render = () => renderHook(() => usePresenter());

beforeEach(() => {
  vi.useFakeTimers();
  resetSearch();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('ResultsStatus usePresenter', () => {
  it('summarizes the found shows, or says nothing was found', () => {
    setSearch({ query: 'forest', params: asked, page: fakeShowsPage('forest', FOREST_SHOWS) });
    expect(render().result.current).toMatchObject({ variant: 'summary', summary: '7 shows found' });

    const nothing = { query: 'nothing', genre: null, page: 1 };
    setSearch({ query: 'nothing', params: nothing, page: fakeShowsPage('nothing', []) });
    const empty = render();
    expect(empty.result.current.variant).toBe('empty');
    expect(empty.result.current.emptyMessage).toContain('“nothing”');
  });

  it('shows the error with Retry, which loads the same search again', async () => {
    const fetchMock = stubShowsApi({ forest: FOREST_SHOWS });
    setSearch({ query: 'forest', params: asked, error: 'TVmaze is down' });
    const { result } = render();
    expect(result.current).toMatchObject({ variant: 'error', errorMessage: 'TVmaze is down' });

    await act(async () => result.current.onRetry());

    expect(fetchMock.mock.calls[0][0]).toBe('/api/shows?q=forest');
    expect(result.current.variant).toBe('summary');
  });

  it('says the server is waking up after 3 seconds of waiting, and starts over for new params', () => {
    setSearch({ query: 'forest', params: asked, isFetching: true });
    const { result } = render();
    expect(result.current.variant).toBe('none');

    act(() => void vi.advanceTimersByTime(3000));
    expect(result.current.variant).toBe('waking');

    setSearch({ params: { ...asked, page: 2 } });
    expect(result.current.variant).toBe('none');
  });
});
