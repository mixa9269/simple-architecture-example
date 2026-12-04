import { searchStore } from '../entities/searchStore';
import { cancelRequest } from './searchRequest';

/** The field changed. An emptied field drops the search at once: no request, no results. */
export const typeQuery = (text: string) => {
  searchStore.setState({ query: text });
  if (text.trim()) return;

  cancelRequest();
  searchStore.setState({ params: null, page: null, error: null, isFetching: false });
};
