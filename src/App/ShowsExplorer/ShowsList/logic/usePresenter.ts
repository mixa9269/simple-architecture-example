import { useStore } from 'zustand';
import { selectShowSkeleton, selectShows } from '../../entities/searchSelectors';
import { searchStore } from '../../entities/searchStore';

/** As many skeletons as cards on a page (the page size itself is the server's business). */
const SKELETON_COUNT = 3;
const SKELETON_KEYS = Array.from({ length: SKELETON_COUNT }, (_, index) => `skeleton-${index}`);

export function usePresenter() {
  const shows = useStore(searchStore, selectShows);
  const showSkeleton = useStore(searchStore, selectShowSkeleton);

  return {
    shows,
    showSkeleton,
    skeletonKeys: SKELETON_KEYS,
    isHidden: !showSkeleton && shows.length === 0,
  };
}
