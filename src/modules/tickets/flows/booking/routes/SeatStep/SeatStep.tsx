import { ActionIcon, Button, Group, Stack, Text } from '@mantine/core';
import { usePresenter } from './logic/usePresenter';
import styles from './styles.module.css';

export function SeatStep() {
  const { rows, seat, canContinue, onChoose, onContinue } = usePresenter();

  return (
    <Stack gap="md">
      <div className={styles.hall}>
        <div className={styles.screen} />
        <Text size="xs" c="dimmed" ta="center" mb="md">
          Screen
        </Text>
        {rows.map(({ row, seats }) => (
          <div key={row} className={styles.row}>
            <Text size="sm" c="dimmed" className={styles.rowLabel}>
              {row}
            </Text>
            {seats.map(({ id, number, label, isTaken, isChosen }) => (
              <ActionIcon
                key={id}
                size="md"
                radius="sm"
                variant={isChosen ? 'filled' : 'default'}
                disabled={isTaken}
                aria-label={label}
                aria-pressed={isChosen}
                onClick={() => onChoose(id)}
              >
                <Text size="xs">{number}</Text>
              </ActionIcon>
            ))}
          </div>
        ))}
      </div>

      <Group justify="space-between">
        <Text>{seat ? `Seat ${seat}` : 'Choose a free seat'}</Text>
        <Button radius="xl" disabled={!canContinue} onClick={onContinue}>
          Continue
        </Button>
      </Group>
    </Stack>
  );
}
