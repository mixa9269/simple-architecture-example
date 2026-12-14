import { track } from '~/lib/analytics';
import { searchStore } from '../entities/searchStore';
import { cancelRequest } from './searchRequest';

/** The field changed. An emptied field drops the search at once: no request, no results. */
export const typeQuery = (text: string) => {
  const wasTyped = searchStore.getState().query.trim() !== '';
  searchStore.setState({ query: text });
  if (text.trim()) return;
  if (wasTyped) track('search_cleared', {});

  cancelRequest();
  searchStore.setState({ params: null, page: null, error: null, isFetching: false });
};
