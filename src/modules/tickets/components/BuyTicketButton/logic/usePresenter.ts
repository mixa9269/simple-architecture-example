import { notifications } from '@mantine/notifications';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router';
import { selectIsLoggedIn } from '~/entities/session/sessionSlice';
import { track } from '~/lib/analytics';
import { useFeatureFlag } from '~/lib/featureFlags';
import { toBookingPath } from '~/modules/tickets/utils/toBookingPath';
import type { Props } from '../types';

/** Buy Ticket on a show (feature flag `ticketBooking`): opens the booking flow, after login for a guest. */
export function usePresenter(props: Props) {
  const { show } = props;
  const isEnabled = useFeatureFlag('ticketBooking');
  const isLoggedIn = useSelector(selectIsLoggedIn);
  const navigate = useNavigate();
  const bookingPath = toBookingPath(show.id);

  // A guest logs in first and then lands in the flow.
  const goToLogIn = () => {
    track('ticket_login_required', { showId: show.id, showName: show.name });
    notifications.show({ color: 'yellow', title: 'Log in first', message: 'Log in to buy tickets' });
    navigate('/login', { state: { from: bookingPath } });
  };

  const startBooking = () => {
    track('ticket_booking_started', { showId: show.id, showName: show.name });
    navigate(bookingPath);
  };

  return {
    isVisible: isEnabled,
    label: `Buy a ticket for ${show.name}`,
    onBuy: isLoggedIn ? startBooking : goToLogIn,
  };
}
