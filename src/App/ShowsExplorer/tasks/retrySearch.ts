import { track } from '~/lib/analytics';
import { searchStore } from '../entities/searchStore';
import { searchShows } from './searchShows';

/** The same search again (after an error). */
export const retrySearch = () => {
  const { params } = searchStore.getState();
  if (!params) return undefined;
  track('search_retried', { query: params.query });
  return searchShows({ ...params });
};
