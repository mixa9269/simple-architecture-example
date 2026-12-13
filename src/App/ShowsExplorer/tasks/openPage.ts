import { track } from '~/lib/analytics';
import { searchStore } from '../entities/searchStore';
import { searchShows } from './searchShows';

/** Another page of the same search; the query and the genre come from the store. */
export const openPage = (page: number) => {
  const { params } = searchStore.getState();
  if (!params) return undefined;
  track('page_changed', { query: params.query, page });
  return searchShows({ ...params, page });
};
