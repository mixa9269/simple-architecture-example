import { useStore } from 'zustand';
import {
  selectGenres,
  selectHasResults,
  selectSelectedGenre,
} from '../../entities/searchSelectors';
import { searchStore } from '../../entities/searchStore';
import { filterByGenre } from '../../tasks/filterByGenre';

const ALL_GENRES = '__all__';

export function usePresenter() {
  const genres = useStore(searchStore, selectGenres);
  const hasResults = useStore(searchStore, selectHasResults);
  const selectedGenre = useStore(searchStore, selectSelectedGenre);

  return {
    isHidden: !hasResults || genres.length === 0,
    items: [
      { value: ALL_GENRES, label: 'All' },
      ...genres.map((genre) => ({ value: genre, label: genre })),
    ],
    value: selectedGenre ?? ALL_GENRES,
    onChange: (value: string) => filterByGenre(value === ALL_GENRES ? null : value),
  };
}
