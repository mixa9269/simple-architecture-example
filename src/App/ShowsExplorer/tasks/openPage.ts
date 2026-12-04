import { searchStore } from '../entities/searchStore';
import { searchShows } from './searchShows';

/** Another page of the same search; the query and the genre come from the store. */
export const openPage = (page: number) => {
  const { params } = searchStore.getState();
  return params ? searchShows({ ...params, page }) : undefined;
};
