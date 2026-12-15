import { SimpleGrid, Text, UnstyledButton } from '@mantine/core';
import { usePresenter } from './logic/usePresenter';
import styles from './styles.module.css';

export function CinemaStep() {
  const { cinemas, onChoose } = usePresenter();

  return (
    <SimpleGrid cols={{ base: 1, sm: 3 }}>
      {cinemas.map((cinema) => (
        <UnstyledButton
          key={cinema.id}
          className={styles.option}
          data-chosen={cinema.isChosen || undefined}
          aria-pressed={cinema.isChosen}
          onClick={() => onChoose(cinema.id)}
        >
          <Text fw={600}>{cinema.name}</Text>
          <Text size="sm" c="dimmed">
            {cinema.address}
          </Text>
        </UnstyledButton>
      ))}
    </SimpleGrid>
  );
}
