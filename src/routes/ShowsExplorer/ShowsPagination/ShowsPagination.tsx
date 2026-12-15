import { Pagination } from '@mantine/core';
import { usePresenter } from './logic/usePresenter';
import styles from './styles.module.css';

export function ShowsPagination() {
  const { isHidden, value, total, onChange } = usePresenter();

  if (isHidden) return null;

  return (
    <div className={styles.pagination}>
      <Pagination value={value} total={total} onChange={onChange} withEdges />
    </div>
  );
}
