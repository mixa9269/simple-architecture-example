import { api, HttpError } from '~/api/api';
import { selectUserEmail } from '~/entities/session/sessionSlice';
import { store } from '~/entities/store';
import { track } from '~/lib/analytics';
import { failure, success, type TaskResult } from '~/lib/taskResult';
import { logOut } from '~/tasks/logOut';
import type { Ticket } from '~types/tickets';
import { bookingStore } from '../entities/bookingStore';

/**
 * Buys the seat the user chose for the logged-in user; the server checks that it is still free.
 * A server that no longer knows the user ends the session.
 */
export const buyTicket = async (): Promise<TaskResult<Ticket>> => {
  const user = selectUserEmail(store.getState());
  if (!user) return { ok: false, error: 'Log in to buy tickets' };
  const { showId, sessionId, seat } = bookingStore.getState();
  if (showId === null || sessionId === null || seat === null) {
    return { ok: false, error: 'Choose a session and a seat first' };
  }

  try {
    const { ticket } = await api.tickets.buy(user, { showId, sessionId, seat });
    const { show, cinema, date, time } = ticket;
    track('ticket_purchased', { showId, showName: show.name, cinema: cinema.name, date, time, seat });
    return success(ticket);
  } catch (error) {
    const isUnknownUser = error instanceof HttpError && error.status === 401;
    if (isUnknownUser) logOut({ reason: 'expired' });
    const result = failure(isUnknownUser ? new Error('Please log in again') : error);
    if (!result.ok) track('ticket_purchase_failed', { showId, error: result.error });
    return result;
  }
};
