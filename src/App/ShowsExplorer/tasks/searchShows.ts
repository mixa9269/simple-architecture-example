import type { ShowsPage } from '~types/api';
import { api } from '~/api/api';
import { track } from '~/lib/analytics';
import { searchStore, type SearchParams } from '../entities/searchStore';
import { failure, success, type TaskResult } from '~/lib/taskResult';
import { replaceRequest } from './searchRequest';

/**
 * Loads one page for the search parameters into the search store; the server finds,
 * filters by genre and paginates. The last page stays on screen while the next one loads.
 * An aborted load (a newer search started) changes nothing.
 */
export const searchShows = async (params: SearchParams): Promise<TaskResult<ShowsPage | null>> => {
  const { signal } = replaceRequest();
  searchStore.setState({ params, isFetching: true });

  try {
    const page = await api.shows.search(params, signal);
    if (signal.aborted) return success(null);
    searchStore.setState({ page, error: null, isFetching: false });
    track('search_completed', {
      query: params.query,
      genre: page.genre,
      page: page.page,
      total: page.total,
      shown: page.filteredTotal,
    });
    return success(page);
  } catch (error) {
    const result = failure(error, signal);
    if (!signal.aborted && !result.ok) {
      searchStore.setState({ page: null, error: result.error, isFetching: false });
      track('search_failed', { query: params.query, error: result.error });
    }
    return result;
  }
};
