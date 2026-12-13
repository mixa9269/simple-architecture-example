import { track } from '~/lib/analytics';
import { searchStore } from '../entities/searchStore';
import { searchShows } from './searchShows';

/** Shows of one genre (null = all), from page 1; the query comes from the store. */
export const filterByGenre = (genre: string | null) => {
  const { params } = searchStore.getState();
  if (!params) return undefined;
  track('genre_selected', { query: params.query, genre });
  return searchShows({ ...params, genre, page: 1 });
};
