import { searchStore } from '../entities/searchStore';
import { searchShows } from './searchShows';

/** The same search again (after an error). */
export const retrySearch = () => {
  const { params } = searchStore.getState();
  return params ? searchShows({ ...params }) : undefined;
};
