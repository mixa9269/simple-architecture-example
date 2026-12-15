import { Navigate, Route, Routes } from 'react-router';
import { AnalyticsPage } from '~/routes/AnalyticsPage/AnalyticsPage';
import { LoginPage } from '~/routes/LoginPage/LoginPage';
import { ShowsExplorer } from '~/routes/ShowsExplorer/ShowsExplorer';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<ShowsExplorer />} />
      <Route path="/login" element={<LoginPage />} />
      {/* Admin pages: no link in the UI, open them by URL. */}
      <Route path="/admin" element={<Navigate to="/admin/analytics" replace />} />
      <Route path="/admin/analytics" element={<AnalyticsPage />} />
      <Route path="/admin/analytics/:userKey" element={<AnalyticsPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
