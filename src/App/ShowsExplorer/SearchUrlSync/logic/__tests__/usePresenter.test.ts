import { act } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { searchStore } from '../../../entities/searchStore';
import { filterByGenre } from '../../../tasks/filterByGenre';
import { openPage } from '../../../tasks/openPage';
import { resetSearch } from '../../../tasks/resetSearch';
import { submitQuery } from '../../../tasks/submitQuery';
import { typeQuery } from '../../../tasks/typeQuery';
import { renderHookInRouter } from '~/testUtils/storeTestUtils';
import { FOREST_SHOWS, flushRequests, names, stubShowsApi } from '../../../testUtils/searchTestUtils';
import { usePresenter } from '../usePresenter';

const render = (url: string) =>
  renderHookInRouter(() => {
    usePresenter();
    return {};
  }, url);
const state = () => searchStore.getState();

beforeEach(() => {
  vi.useFakeTimers();
  resetSearch();
  stubShowsApi({ forest: FOREST_SHOWS });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('SearchUrlSync usePresenter — the search and the URL', () => {
  it('opens the search from the URL and keeps the URL while it loads', async () => {
    const { result } = render('/?q=forest&genre=Drama&page=2');
    expect(state()).toMatchObject({ query: 'forest', isFetching: true });
    expect(result.current.location.search).toBe('?q=forest&genre=Drama&page=2');

    await flushRequests();

    expect(names(state().page?.shows)).toEqual(['Forest 4', 'Forest 5']);
    expect(result.current.location.search).toBe('?q=forest&genre=Drama&page=2');
  });

  it('writes what the server applied: an unknown genre and a page out of range are dropped', async () => {
    const { result } = render('/?q=forest&genre=Horror&page=9');

    await flushRequests();

    expect(result.current.location.search).toBe('?q=forest&page=3');
  });

  it('writes the settled search and clears the URL with the field', async () => {
    const { result } = render('/');

    act(() => typeQuery('forest'));
    expect(result.current.location.search).toBe('');
    act(() => void submitQuery());
    await flushRequests();
    expect(result.current.location.search).toBe('?q=forest');

    act(() => void filterByGenre('Drama'));
    act(() => void openPage(2));
    expect(result.current.location.search).toBe('?q=forest');
    await flushRequests();
    expect(result.current.location.search).toBe('?q=forest&genre=Drama&page=2');

    act(() => typeQuery(''));
    expect(result.current.location.search).toBe('');
  });

  it('forgets the search when the screen is gone', async () => {
    const { unmount } = render('/?q=forest');
    await flushRequests();

    unmount();

    expect(state()).toMatchObject({ query: '', page: null, isStarted: false });
  });
});
