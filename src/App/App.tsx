import { Container, Text, Title } from '@mantine/core';
import { Navigate, Route, Routes } from 'react-router';
import { AccountBar } from './AccountBar/AccountBar';
import { AnalyticsPage } from './AnalyticsPage/AnalyticsPage';
import { LoginPage } from './LoginPage/LoginPage';
import { PageViewTracker } from './PageViewTracker/PageViewTracker';
import { ServerMessageListener } from './ServerMessageListener/ServerMessageListener';
import { ShowsExplorer } from './ShowsExplorer/ShowsExplorer';
import styles from './styles.module.css';

export function App() {
  return (
    <Container size="md" className={styles.app}>
      <ServerMessageListener />
      <PageViewTracker />
      <AccountBar />
      <header className={styles.header}>
        <Title order={1} className={styles.title}>
          TV Shows Explorer
        </Title>
        <Text c="dimmed">Find your next binge — powered by TVmaze</Text>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<ShowsExplorer />} />
          <Route path="/login" element={<LoginPage />} />
          {/* Admin pages: no link in the UI, open them by URL. */}
          <Route path="/admin" element={<Navigate to="/admin/analytics" replace />} />
          <Route path="/admin/analytics" element={<AnalyticsPage />} />
          <Route path="/admin/analytics/:userKey" element={<AnalyticsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </Container>
  );
}
