import type { Show } from '~types/api';
import type { SearchState, SearchStatus } from './searchStore';

const NO_SHOWS: Show[] = [];
const NO_GENRES: string[] = [];

// Selectors return primitives or references kept in the store, so `useStore` re-renders only on change.

/**
 * Loading from the first keystroke until the answer arrives (debounce pending or fetching),
 * so the indicator doesn't flicker between typing and the request.
 */
export const selectStatus = (state: SearchState): SearchStatus => {
  const { query, params, isFetching, error } = state;
  const typed = query.trim();
  if (!typed) return 'idle';
  if (isFetching || typed !== params?.query) return 'loading';
  return error ? 'error' : 'success';
};

export const selectHasResults = (state: SearchState) => (state.page?.total ?? 0) > 0;

export const selectShows = (state: SearchState) => state.page?.shows ?? NO_SHOWS;

export const selectGenres = (state: SearchState) => state.page?.genres ?? NO_GENRES;

// While fetching: what was asked (the controls react at once). After: what the server applied.
export const selectSelectedGenre = (state: SearchState) =>
  state.isFetching && state.params ? state.params.genre : (state.page?.genre ?? null);

export const selectSelectedPage = (state: SearchState) =>
  state.isFetching && state.params ? state.params.page : (state.page?.page ?? 1);

export const selectIsStarted = (state: SearchState) => state.isStarted;

/** The field, as typed. */
export const selectQuery = (state: SearchState) => state.query;

export const selectTypedQuery = (state: SearchState) => state.query.trim();

export const selectIsLoading = (state: SearchState) => selectStatus(state) === 'loading';

export const selectError = (state: SearchState) => state.error;

// What the server applied to the shown page (not what is being asked right now).
export const selectAppliedGenre = (state: SearchState) => state.page?.genre ?? null;

export const selectAppliedPage = (state: SearchState) => state.page?.page ?? 1;

export const selectTotalPages = (state: SearchState) => state.page?.totalPages ?? 0;

export const selectTotalCount = (state: SearchState) => state.page?.total ?? 0;

export const selectFilteredCount = (state: SearchState) => state.page?.filteredTotal ?? 0;

/** The query of the shown results, not of the one being typed or loaded. */
export const selectShownQuery = (state: SearchState) => state.page?.query ?? state.query.trim();

/** The params being fetched right now (a reference kept in the store), or null. */
export const selectWaitingFor = (state: SearchState) => (state.isFetching ? state.params : null);

/** Skeletons instead of cards: a search loads and there are no results to keep on screen. */
export const selectShowSkeleton = (state: SearchState) =>
  selectStatus(state) === 'loading' && !selectHasResults(state);
