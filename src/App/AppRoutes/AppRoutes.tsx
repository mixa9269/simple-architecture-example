import { Navigate, Route, Routes } from 'react-router';
import { AnalyticsPage } from '~/routes/AnalyticsPage/AnalyticsPage';
import { BookingLayout } from '~/modules/tickets/flows/booking/routes/BookingLayout/BookingLayout';
import { CinemaStep } from '~/modules/tickets/flows/booking/routes/CinemaStep/CinemaStep';
import { SeatStep } from '~/modules/tickets/flows/booking/routes/SeatStep/SeatStep';
import { SessionStep } from '~/modules/tickets/flows/booking/routes/SessionStep/SessionStep';
import { SummaryStep } from '~/modules/tickets/flows/booking/routes/SummaryStep/SummaryStep';
import { MyTickets } from '~/modules/tickets/routes/MyTickets/MyTickets';
import { LoginPage } from '~/routes/LoginPage/LoginPage';
import { ShowsExplorer } from '~/routes/ShowsExplorer/ShowsExplorer';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<ShowsExplorer />} />
      <Route path="/login" element={<LoginPage />} />
      {/* Buying a ticket: a flow of screens in one frame; the frame guards the order of the steps. */}
      <Route path="/book/:showId" element={<BookingLayout />}>
        <Route index element={<Navigate to="cinema" replace />} />
        <Route path="cinema" element={<CinemaStep />} />
        <Route path="session" element={<SessionStep />} />
        <Route path="seat" element={<SeatStep />} />
        <Route path="summary" element={<SummaryStep />} />
      </Route>
      <Route path="/tickets" element={<MyTickets />} />
      {/* Admin pages: no link in the UI, open them by URL. */}
      <Route path="/admin" element={<Navigate to="/admin/analytics" replace />} />
      <Route path="/admin/analytics" element={<AnalyticsPage />} />
      <Route path="/admin/analytics/:userKey" element={<AnalyticsPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
