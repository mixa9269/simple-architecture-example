import { searchStore } from '../entities/searchStore';
import { searchShows } from './searchShows';

/** Shows of one genre (null = all), from page 1; the query comes from the store. */
export const filterByGenre = (genre: string | null) => {
  const { params } = searchStore.getState();
  return params ? searchShows({ ...params, genre, page: 1 }) : undefined;
};
