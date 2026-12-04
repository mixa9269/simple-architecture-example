import { describe, expect, it } from 'vitest';
import { FOREST_SHOWS, fakeShowsPage } from '../../testUtils/searchTestUtils';
import {
  selectHasResults,
  selectIsLoading,
  selectSelectedGenre,
  selectSelectedPage,
  selectShowSkeleton,
  selectShownQuery,
  selectStatus,
  selectWaitingFor,
} from '../searchSelectors';
import { EMPTY_SEARCH } from '../searchStore';

const shown = { ...EMPTY_SEARCH, query: 'forest', page: fakeShowsPage('forest', FOREST_SHOWS) };
const asked = { query: 'forest', genre: 'Drama', page: 2 };

describe('search selectors', () => {
  it('select what the server applied once it answered', () => {
    const settled = { ...shown, params: asked };
    expect(selectSelectedGenre(settled)).toBeNull();
    expect(selectSelectedPage(settled)).toBe(1);
    expect(selectHasResults(settled)).toBe(true);
  });

  it('select what was asked while it loads, so the controls react at once', () => {
    const loading = { ...shown, params: asked, isFetching: true };
    expect(selectSelectedGenre(loading)).toBe('Drama');
    expect(selectSelectedPage(loading)).toBe(2);
  });

  it('have no results and page 1 before the first answer', () => {
    expect(selectHasResults(EMPTY_SEARCH)).toBe(false);
    expect(selectSelectedPage(EMPTY_SEARCH)).toBe(1);
  });

  it('name the shown query, not the one being typed, and what is being waited for', () => {
    const typing = { ...shown, query: 'pine ', params: { ...asked, query: 'forest' } };
    expect(selectShownQuery(typing)).toBe('forest');
    expect(selectShownQuery({ ...EMPTY_SEARCH, query: ' pine ' })).toBe('pine');
    expect(selectWaitingFor(typing)).toBeNull();
    expect(selectWaitingFor({ ...typing, isFetching: true })).toBe(typing.params);
  });

  it('are loading while typing or fetching, with skeletons only when nothing is shown', () => {
    const fetching = { ...EMPTY_SEARCH, query: 'forest', params: asked, isFetching: true };
    expect(selectIsLoading(fetching)).toBe(true);
    expect(selectShowSkeleton(fetching)).toBe(true);
    expect(selectShowSkeleton({ ...fetching, page: shown.page })).toBe(false);
    expect(selectIsLoading({ ...EMPTY_SEARCH, query: '  ' })).toBe(false);
  });
});

describe('selectStatus', () => {
  const settled = { ...EMPTY_SEARCH, query: 'murder', params: { query: 'murder', genre: null, page: 1 } };

  it('is idle for an empty field', () => {
    expect(selectStatus({ ...settled, query: '  ', params: null })).toBe('idle');
  });

  it('is loading while the typed text is not asked yet (debounce) or is being fetched', () => {
    expect(selectStatus({ ...settled, query: 'murd' })).toBe('loading');
    expect(selectStatus({ ...settled, params: null })).toBe('loading');
    expect(selectStatus({ ...settled, isFetching: true })).toBe('loading');
  });

  it('reports success or error once the answer has arrived', () => {
    expect(selectStatus(settled)).toBe('success');
    expect(selectStatus({ ...settled, query: ' murder ' })).toBe('success');
    expect(selectStatus({ ...settled, error: 'boom' })).toBe('error');
  });
});
