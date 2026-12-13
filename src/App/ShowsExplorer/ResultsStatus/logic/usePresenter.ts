import { useStore } from 'zustand';
import {
  selectAppliedGenre,
  selectError,
  selectFilteredCount,
  selectShownQuery,
  selectStatus,
  selectTotalCount,
  selectWaitingFor,
} from '../../entities/searchSelectors';
import { searchStore, type SearchStatus } from '../../entities/searchStore';
import type { ResultsStatusVariant } from '../types';
import { retrySearch } from '../../tasks/retrySearch';
import { formatSummary } from './utils/formatSummary';
import { useIsSlow } from './useIsSlow';

function getVariant(
  status: SearchStatus,
  totalCount: number,
  isSlow: boolean,
): ResultsStatusVariant {
  if (status === 'error') return 'error';
  // A sleeping free-tier server takes up to a minute to answer: say so instead of looking frozen.
  if (isSlow) return 'waking';
  // Shown results keep their summary while the next query loads.
  if (totalCount > 0) return 'summary';
  return status === 'success' ? 'empty' : 'none';
}

export function usePresenter() {
  const status = useStore(searchStore, selectStatus);
  const query = useStore(searchStore, selectShownQuery);
  const genre = useStore(searchStore, selectAppliedGenre);
  const error = useStore(searchStore, selectError);
  const totalCount = useStore(searchStore, selectTotalCount);
  const filteredCount = useStore(searchStore, selectFilteredCount);
  const waitingFor = useStore(searchStore, selectWaitingFor);
  const isSlow = useIsSlow(waitingFor, waitingFor !== null);

  return {
    variant: getVariant(status, totalCount, isSlow),
    errorMessage: error ?? 'Something went wrong',
    emptyMessage: `Nothing found for “${query}”. Try another title.`,
    summary: formatSummary(totalCount, filteredCount, genre),
    onRetry: retrySearch,
  };
}
