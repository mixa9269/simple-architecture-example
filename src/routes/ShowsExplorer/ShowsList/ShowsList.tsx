import { ShowCard } from './ShowCard/ShowCard';
import { ShowCardSkeleton } from './ShowCardSkeleton/ShowCardSkeleton';
import { ShowRow } from './ShowRow/ShowRow';
import { ShowRowSkeleton } from './ShowRowSkeleton/ShowRowSkeleton';
import { usePresenter } from './logic/usePresenter';
import styles from './styles.module.css';

export function ShowsList() {
  const { shows, skeletonKeys, showSkeleton, isHidden, isRows } = usePresenter();

  if (isHidden) return null;

  const Show = isRows ? ShowRow : ShowCard;
  const Skeleton = isRows ? ShowRowSkeleton : ShowCardSkeleton;

  return (
    <div className={isRows ? styles.rows : styles.grid} aria-busy={showSkeleton}>
      {showSkeleton
        ? skeletonKeys.map((key) => <Skeleton key={key} />)
        : shows.map((show) => <Show key={show.id} show={show} />)}
    </div>
  );
}
