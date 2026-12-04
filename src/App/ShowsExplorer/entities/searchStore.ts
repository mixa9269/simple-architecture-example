import { createStore } from 'zustand/vanilla';
import type { ShowsPage, ShowsQuery } from '~types/api';

/** What the user asked for: the committed query, the genre (null = all) and the page. */
export type SearchParams = ShowsQuery;

/** What the search shows: nothing typed, waiting (debounce or server), a page, or an error. */
export type SearchStatus = 'idle' | 'loading' | 'success' | 'error';

export interface SearchState {
  /** The field, as typed. */
  query: string;
  /** What was asked last. */
  params: SearchParams | null;
  /** The last answer: stays on screen while the next one loads. */
  page: ShowsPage | null;
  error: string | null;
  isFetching: boolean;
  /** The search was opened (from the URL): until then the URL is left alone. */
  isStarted: boolean;
}

export const EMPTY_SEARCH: SearchState = {
  query: '',
  params: null,
  page: null,
  error: null,
  isFetching: false,
  isStarted: false,
};

/**
 * The ShowsExplorer search: a local store of this feature (not the global Redux store).
 * Get/set only: tasks write it, the components of ShowsExplorer read it through selectors.
 */
export const searchStore = createStore<SearchState>()(() => EMPTY_SEARCH);
