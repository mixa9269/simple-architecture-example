import { Card, Skeleton } from '@mantine/core';
import styles from './styles.module.css';

// Title, meta and three summary lines next to the poster.
const LINES = [
  { key: 'title', width: '50%', height: 20 },
  { key: 'meta', width: '30%', height: 12 },
  { key: 'summary-1', width: '100%', height: 12 },
  { key: 'summary-2', width: '95%', height: 12 },
  { key: 'summary-3', width: '60%', height: 12 },
];

export function ShowRowSkeleton() {
  return (
    <Card padding={0} radius="lg" className={styles.row} aria-hidden="true">
      <Skeleton className={styles.poster} radius={0} />
      <div className={styles.body}>
        {LINES.map((line) => (
          <Skeleton key={line.key} height={line.height} width={line.width} mb="sm" radius="xl" />
        ))}
      </div>
    </Card>
  );
}
