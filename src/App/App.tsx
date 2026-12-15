import { Container, Text, Title } from '@mantine/core';
import { Link } from 'react-router';
import { AccountBar } from './AccountBar/AccountBar';
import { AppRoutes } from './AppRoutes/AppRoutes';
import { PageViewTracker } from './PageViewTracker/PageViewTracker';
import { ServerMessageListener } from './ServerMessageListener/ServerMessageListener';
import styles from './styles.module.css';

export function App() {
  return (
    <Container size="md" className={styles.app}>
      <ServerMessageListener />
      <PageViewTracker />
      <AccountBar />
      <header className={styles.header}>
        <Title order={1} className={styles.title}>
          <Link to="/" className={styles.homeLink}>
            TV Shows Explorer
          </Link>
        </Title>
        <Text c="dimmed">Find your next binge — powered by TVmaze</Text>
      </header>
      <main>
        <AppRoutes />
      </main>
    </Container>
  );
}
