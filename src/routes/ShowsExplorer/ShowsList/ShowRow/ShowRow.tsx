import { Anchor, Badge, Card, Group, Image, Text, Title } from '@mantine/core';
import { FavoriteStar } from '~/components/FavoriteStar/FavoriteStar';
import { BuyTicketButton } from '~/modules/tickets/components/BuyTicketButton/BuyTicketButton';
import { usePresenter } from './logic/usePresenter';
import styles from './styles.module.css';
import type { Props } from './types';

/** The row design of a show (feature flag `showCardRows`): poster on the left, details on the right. */
export function ShowRow(props: Props) {
  const { show, name, url, onOpenShow, imageUrl, meta, genres, summary } = usePresenter(props);

  return (
    <Card component="article" padding={0} radius="lg" className={styles.row}>
      <div className={styles.poster}>
        {imageUrl ? (
          <Image src={imageUrl} alt={`${name} poster`} className={styles.image} loading="lazy" />
        ) : (
          <div className={styles.noImage}>No poster</div>
        )}
      </div>

      <div className={styles.body}>
        <Group justify="space-between" wrap="nowrap" gap="xs">
          <Title order={3} size="h4" lineClamp={1}>
            <Anchor
              href={url}
              onClick={onOpenShow}
              target="_blank"
              rel="noreferrer"
              c="inherit"
              underline="hover"
            >
              {name}
            </Anchor>
          </Title>
          <FavoriteStar show={show} />
        </Group>

        {(meta || genres.length > 0) && (
          <Group gap={6} mt={4}>
            {meta && (
              <Text size="sm" c="dimmed" mr={4}>
                {meta}
              </Text>
            )}
            {genres.map((genre) => (
              <Badge key={genre} variant="light" size="sm">
                {genre}
              </Badge>
            ))}
          </Group>
        )}

        {summary && (
          <Text size="sm" c="dimmed" lineClamp={4} mt="sm">
            {summary}
          </Text>
        )}

        <BuyTicketButton show={show} />
      </div>
    </Card>
  );
}
