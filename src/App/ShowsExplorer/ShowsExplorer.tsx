import { GenreChips } from './GenreChips/GenreChips';
import { usePresenter } from './logic/usePresenter';
import { ResultsStatus } from './ResultsStatus/ResultsStatus';
import { SearchInput } from './SearchInput/SearchInput';
import { ShowsList } from './ShowsList/ShowsList';
import { ShowsPagination } from './ShowsPagination/ShowsPagination';
import styles from './styles.module.css';

/** Layout only: every child reads the search store itself and calls its own tasks. */
export function ShowsExplorer() {
  usePresenter();

  return (
    <section className={styles.explorer}>
      <SearchInput />
      <ResultsStatus />
      <GenreChips />
      <ShowsList />
      <ShowsPagination />
    </section>
  );
}
