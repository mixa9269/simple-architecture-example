import { Text, Title } from '@mantine/core';
import { usePresenter } from './logic/usePresenter';
import styles from './styles.module.css';
import { UserHistory } from './UserHistory/UserHistory';
import { UsersList } from './UsersList/UsersList';

/** The admin page of the analytics: who did something, and what exactly (/#/admin/analytics/<key>). */
export function AnalyticsPage() {
  const { userKey } = usePresenter();

  return (
    <section>
      <Title order={2} size="h3" mb="md">
        Analytics
      </Title>
      <div className={styles.columns}>
        <UsersList selectedKey={userKey} />
        {/* A new user = a new history: the key remounts it with a clean state. */}
        {userKey ? (
          <UserHistory key={userKey} userKey={userKey} />
        ) : (
          <Text c="dimmed" className={styles.hint}>
            Pick a user to see their actions.
          </Text>
        )}
      </div>
    </section>
  );
}
