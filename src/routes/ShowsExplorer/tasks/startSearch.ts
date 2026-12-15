import { track } from '~/lib/analytics';
import {
  EMPTY_SEARCH,
  searchStore,
  type SearchParams,
} from '../entities/searchStore';
import { searchShows } from './searchShows';

/** Opens the search the page was opened with (from the URL); an empty query just starts idle. */
export const startSearch = (initial: SearchParams) => {
  searchStore.setState({ ...EMPTY_SEARCH, query: initial.query, isStarted: true });
  if (!initial.query) return undefined;
  track('search_restored', initial);
  return searchShows(initial);
};
