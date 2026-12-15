import { Badge, Card, Image, Stack, Text, Title } from '@mantine/core';
import { usePresenter } from './logic/usePresenter';
import styles from './styles.module.css';
import type { Props } from './types';

export function TicketCard(props: Props) {
  const { showName, imageUrl, when, place, seat } = usePresenter(props);

  return (
    <Card component="article" radius="lg" padding="md" className={styles.card}>
      <div className={styles.poster}>
        {imageUrl && <Image src={imageUrl} alt={`${showName} poster`} className={styles.image} />}
      </div>
      <Stack gap={4}>
        <Title order={3} size="h4" lineClamp={1}>
          {showName}
        </Title>
        <Text fw={500}>{when}</Text>
        <Text size="sm" c="dimmed">
          {place}
        </Text>
        <Badge variant="light" size="lg" w="fit-content">
          {seat}
        </Badge>
      </Stack>
    </Card>
  );
}
