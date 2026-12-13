import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { track } from '~/lib/analytics';
import { errorResponse } from '~/testUtils/fixtures';
import { FOREST_SHOWS, stubShowsApi } from '../../testUtils/searchTestUtils';
import { filterByGenre } from '../filterByGenre';
import { openPage } from '../openPage';
import { resetSearch } from '../resetSearch';
import { startSearch } from '../startSearch';
import { submitQuery } from '../submitQuery';
import { typeQuery } from '../typeQuery';

vi.mock('~/lib/analytics', () => ({ track: vi.fn() }));

const tracked = () => vi.mocked(track).mock.calls.map(([name, props]) => [name, props]);

beforeEach(() => {
  resetSearch();
  vi.mocked(track).mockClear();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('search tracking', () => {
  it('tracks what the user asked and what they got', async () => {
    stubShowsApi({ forest: FOREST_SHOWS });
    typeQuery('forest');
    await submitQuery();
    await filterByGenre('Drama');
    await openPage(2);

    expect(tracked()).toEqual([
      ['search_submitted', { query: 'forest' }],
      ['search_completed', { query: 'forest', genre: null, page: 1, total: 7, shown: 7 }],
      ['genre_selected', { query: 'forest', genre: 'Drama' }],
      ['search_completed', { query: 'forest', genre: 'Drama', page: 1, total: 7, shown: 5 }],
      ['page_changed', { query: 'forest', page: 2 }],
      ['search_completed', { query: 'forest', genre: 'Drama', page: 2, total: 7, shown: 5 }],
    ]);
  });

  it('tracks a search opened from a link, a failure and a cleared field', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal('fetch', vi.fn(async () => errorResponse(502, { error: 'TVmaze is down' })));
    await startSearch({ query: 'forest', genre: 'Drama', page: 2 });
    typeQuery('');
    typeQuery('');

    expect(tracked()).toEqual([
      ['search_restored', { query: 'forest', genre: 'Drama', page: 2 }],
      ['search_failed', { query: 'forest', error: 'TVmaze is down' }],
      ['search_cleared', {}],
    ]);
  });
});
