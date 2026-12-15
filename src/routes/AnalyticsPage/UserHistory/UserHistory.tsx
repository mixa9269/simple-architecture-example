import { Button, Group, Paper, Stack, Text, Timeline, Title } from '@mantine/core';
import { usePresenter } from './logic/usePresenter';
import styles from './styles.module.css';
import type { Props } from './types';

/** One user's actions, visit by visit, in the order they happened. */
export function UserHistory(props: Props) {
  const { title, summary, visits, isEmpty, error, isLoading, onRefresh } = usePresenter(props);

  return (
    <Paper radius="lg" p="lg" className={styles.panel}>
      <Group justify="space-between" align="flex-start" mb="md">
        <div>
          <Title order={3} size="h4" className={styles.title}>
            {title}
          </Title>
          <Text size="sm" c="dimmed">
            {summary}
          </Text>
        </div>
        <Button variant="light" size="compact-sm" radius="xl" loading={isLoading} onClick={onRefresh}>
          Refresh
        </Button>
      </Group>

      {error && <Text c="red">{error}</Text>}
      {isEmpty && <Text c="dimmed">No actions yet.</Text>}

      <Stack gap="xl">
        {visits.map((visit) => (
          <section key={visit.id}>
            <Text size="sm" fw={600} c="dimmed" mb="sm">
              {visit.title}
            </Text>
            <Timeline active={visit.items.length - 1} bulletSize={12} lineWidth={2}>
              {visit.items.map((item) => (
                <Timeline.Item key={item.id} color={item.color} title={item.title}>
                  {item.details && (
                    <Text size="sm" c="dimmed">
                      {item.details}
                    </Text>
                  )}
                  <Text size="xs" c="dimmed" mt={2}>
                    {item.time}
                  </Text>
                </Timeline.Item>
              ))}
            </Timeline>
          </section>
        ))}
      </Stack>
    </Paper>
  );
}
