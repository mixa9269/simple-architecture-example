import { Button, Group, NavLink, Paper, Text } from '@mantine/core';
import { Link } from 'react-router';
import { usePresenter } from './logic/usePresenter';
import styles from './styles.module.css';
import type { Props } from './types';

export function UsersList(props: Props) {
  const { items, error, isLoading, onRefresh } = usePresenter(props);

  return (
    <Paper component="nav" radius="lg" p="sm" className={styles.panel} aria-label="Users">
      <Group justify="space-between" mb="xs" px="xs">
        <Text fw={600}>Users</Text>
        <Button variant="subtle" size="compact-sm" radius="xl" loading={isLoading} onClick={onRefresh}>
          Refresh
        </Button>
      </Group>
      {error && (
        <Text c="red" size="sm" px="xs">
          {error}
        </Text>
      )}
      {items.map((item) => (
        <NavLink
          key={item.key}
          component={Link}
          to={item.to}
          label={item.label}
          description={item.description}
          active={item.active}
          className={item.isAnonymous ? styles.anonymous : styles.user}
        />
      ))}
    </Paper>
  );
}
