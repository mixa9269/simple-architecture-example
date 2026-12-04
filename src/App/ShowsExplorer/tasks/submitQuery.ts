import { searchStore } from '../entities/searchStore';
import { searchShows } from './searchShows';

/**
 * The typed query settled (after the debounce): search it from page 1 with all genres.
 * Typed back to the query on screen: nothing to send, the genre and the page stay.
 */
export const submitQuery = () => {
  const { query, params } = searchStore.getState();
  const trimmed = query.trim();
  if (!trimmed || trimmed === params?.query) return;
  return searchShows({ query: trimmed, genre: null, page: 1 });
};
