import { Button, Group, Stack, Text } from '@mantine/core';
import { usePresenter } from './logic/usePresenter';

export function SessionStep() {
  const { cinemaName, days, isEmpty, onChoose } = usePresenter();

  return (
    <Stack gap="md">
      <Text c="dimmed">Sessions at {cinemaName}</Text>
      {isEmpty && <Text>No sessions left in the next days. Try another cinema.</Text>}
      {days.map((day) => (
        <Stack key={day.date} gap={6}>
          <Text fw={600}>{day.label}</Text>
          <Group gap="xs">
            {day.sessions.map((session) => (
              <Button
                key={session.id}
                variant={session.isChosen ? 'filled' : 'default'}
                radius="xl"
                aria-pressed={session.isChosen}
                onClick={() => onChoose(session.id)}
              >
                {session.time}
              </Button>
            ))}
          </Group>
        </Stack>
      ))}
    </Stack>
  );
}
