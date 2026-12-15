import { GenreChips } from './GenreChips/GenreChips';
import { ResultsStatus } from './ResultsStatus/ResultsStatus';
import { SearchInput } from './SearchInput/SearchInput';
import { SearchUrlSync } from './SearchUrlSync/SearchUrlSync';
import { ShowsList } from './ShowsList/ShowsList';
import { ShowsPagination } from './ShowsPagination/ShowsPagination';
import styles from './styles.module.css';

/**
 * Layout only, rendered once: every child reads the search store itself and calls its own tasks;
 * the search's lifetime and the URL live in SearchUrlSync.
 */
export function ShowsExplorer() {
  return (
    <>
      <SearchUrlSync />
      <section className={styles.explorer}>
        <SearchInput />
        <ResultsStatus />
        <GenreChips />
        <ShowsList />
        <ShowsPagination />
      </section>
    </>
  );
}
