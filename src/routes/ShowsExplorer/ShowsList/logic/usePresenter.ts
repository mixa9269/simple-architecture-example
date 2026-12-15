import { useStore } from 'zustand';
import { useFeatureFlag } from '~/lib/featureFlags';
import { selectShowSkeleton, selectShows } from '../../entities/searchSelectors';
import { searchStore } from '../../entities/searchStore';

/** As many skeletons as cards on a page (the page size itself is the server's business). */
const SKELETON_COUNT = 3;
const SKELETON_KEYS = Array.from({ length: SKELETON_COUNT }, (_, index) => `skeleton-${index}`);

export function usePresenter() {
  const shows = useStore(searchStore, selectShows);
  const showSkeleton = useStore(searchStore, selectShowSkeleton);
  // Switched live by the server (GET /api/feature-flags/showCardRows/set?value=true).
  const isRows = useFeatureFlag('showCardRows');

  return {
    shows,
    showSkeleton,
    skeletonKeys: SKELETON_KEYS,
    isHidden: !showSkeleton && shows.length === 0,
    isRows,
  };
}
