import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { searchStore } from '../../entities/searchStore';
import {
  FOREST_SHOWS,
  PINE_SHOWS,
  names,
  stubShowsApi,
} from '../../testUtils/searchTestUtils';
import { filterByGenre } from '../filterByGenre';
import { openPage } from '../openPage';
import { resetSearch } from '../resetSearch';
import { retrySearch } from '../retrySearch';
import { startSearch } from '../startSearch';
import { submitQuery } from '../submitQuery';
import { typeQuery } from '../typeQuery';

const state = () => searchStore.getState();

/** Types a query and lets the debounce fire (the debounce itself is the field's job). */
const search = async (text: string) => {
  typeQuery(text);
  await submitQuery();
};

beforeEach(() => {
  resetSearch();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('search tasks', () => {
  it('opens the search from the URL, and starts idle without a query', async () => {
    stubShowsApi({ forest: FOREST_SHOWS });
    await startSearch({ query: 'forest', genre: 'Drama', page: 2 });
    expect(state()).toMatchObject({ query: 'forest', isStarted: true });
    expect(names(state().page?.shows)).toEqual(['Forest 4', 'Forest 5']);

    await startSearch({ query: '', genre: null, page: 1 });
    expect(state()).toMatchObject({ query: '', page: null, params: null, isStarted: true });
  });

  it('filters by genre from page 1 and opens another page, the query coming from the store', async () => {
    const fetchMock = stubShowsApi({ forest: FOREST_SHOWS });
    await search('forest');

    await filterByGenre('Drama');
    await openPage(2);

    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      '/api/shows?q=forest',
      '/api/shows?q=forest&genre=Drama',
      '/api/shows?q=forest&genre=Drama&page=2',
    ]);
    expect(names(state().page?.shows)).toEqual(['Forest 4', 'Forest 5']);
  });

  it('sends nothing when the query is typed back, keeping genre and page', async () => {
    const fetchMock = stubShowsApi({ forest: FOREST_SHOWS });
    await search(' forest ');
    await filterByGenre('Drama');
    await openPage(2);

    typeQuery('fores');
    await search('forest ');

    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(state().params).toEqual({ query: 'forest', genre: 'Drama', page: 2 });
  });

  it('opens a new query on page 1 with all genres', async () => {
    stubShowsApi({ forest: FOREST_SHOWS, pine: PINE_SHOWS });
    await search('forest');
    await filterByGenre('Drama');

    await search('pine');

    expect(state().params).toEqual({ query: 'pine', genre: null, page: 1 });
    expect(names(state().page?.shows)).toEqual(['Pine']);
  });

  it('drops everything at once when the field is emptied, also a pending request', async () => {
    stubShowsApi({ forest: FOREST_SHOWS });
    await search('forest');
    typeQuery('pine');
    const pending = submitQuery();

    typeQuery('  ');
    await pending;

    expect(state()).toMatchObject({ query: '  ', page: null, params: null, isFetching: false });
  });

  it('does nothing for genre, page or retry before the first search', () => {
    const fetchMock = stubShowsApi({});

    void filterByGenre('Drama');
    void openPage(2);
    void retrySearch();
    void submitQuery();

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('forgets the search when the screen is gone', async () => {
    stubShowsApi({ forest: FOREST_SHOWS });
    await search('forest');

    resetSearch();

    expect(state()).toMatchObject({ query: '', page: null, isStarted: false });
  });
});
