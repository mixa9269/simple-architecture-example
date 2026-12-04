import { useStore } from 'zustand';
import {
  selectHasResults,
  selectSelectedPage,
  selectTotalPages,
} from '../../entities/searchSelectors';
import { searchStore } from '../../entities/searchStore';
import { openPage } from '../../tasks/openPage';

export function usePresenter() {
  const hasResults = useStore(searchStore, selectHasResults);
  const total = useStore(searchStore, selectTotalPages);
  const value = useStore(searchStore, selectSelectedPage);

  return {
    isHidden: !hasResults || total <= 1,
    value,
    total,
    onChange: openPage,
  };
}
