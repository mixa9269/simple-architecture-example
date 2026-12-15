import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { useStore } from 'zustand';
import {
  selectAppliedGenre,
  selectAppliedPage,
  selectIsStarted,
  selectStatus,
  selectTypedQuery,
} from '../../entities/searchSelectors';
import { searchStore } from '../../entities/searchStore';
import { resetSearch } from '../../tasks/resetSearch';
import { startSearch } from '../../tasks/startSearch';
import { getUrlState, readSearchUrl } from './utils/searchUrl';
import { useSearchUrl } from './useSearchUrl';

/**
 * The search screen's lifetime: opens the search from the URL on mount, forgets it on unmount,
 * and keeps the URL in sync with the settled search (the URL is an output).
 */
export function usePresenter() {
  const [searchParams] = useSearchParams();
  const [initial] = useState(() => readSearchUrl(searchParams.toString()));

  useEffect(() => {
    startSearch(initial);
    return () => resetSearch();
  }, [initial]);

  const isStarted = useStore(searchStore, selectIsStarted);
  const status = useStore(searchStore, selectStatus);
  const query = useStore(searchStore, selectTypedQuery);
  const genre = useStore(searchStore, selectAppliedGenre);
  const page = useStore(searchStore, selectAppliedPage);

  useSearchUrl(isStarted ? getUrlState(status, { query, genre, page }) : null);
}
