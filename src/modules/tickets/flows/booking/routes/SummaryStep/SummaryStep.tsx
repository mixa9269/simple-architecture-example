import { Button, Card, Group, Stack, Text } from '@mantine/core';
import { usePresenter } from './logic/usePresenter';

export function SummaryStep() {
  const { details, isBuying, onBuy, onChangeSeat } = usePresenter();

  return (
    <Stack gap="md">
      <Card withBorder radius="lg" padding="lg">
        <Stack gap="sm">
          {details.map((detail) => (
            <Group key={detail.label} gap="md" wrap="nowrap" align="flex-start">
              <Text c="dimmed" w={70}>
                {detail.label}
              </Text>
              <Text fw={500}>{detail.value}</Text>
            </Group>
          ))}
        </Stack>
      </Card>
      <Group justify="flex-end">
        <Button variant="default" radius="xl" onClick={onChangeSeat}>
          Change seat
        </Button>
        <Button radius="xl" loading={isBuying} onClick={onBuy}>
          Buy ticket
        </Button>
      </Group>
    </Stack>
  );
}
