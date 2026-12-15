import { api, HttpError } from '~/api/api';
import { selectUserEmail } from '~/entities/session/sessionSlice';
import { store } from '~/entities/store';
import { track } from '~/lib/analytics';
import { failure, success, type TaskResult } from '~/lib/taskResult';
import { logOut } from '~/tasks/logOut';
import type { Ticket } from '~types/tickets';

/**
 * The logged-in user's upcoming tickets, earliest first (the server keeps and sorts them).
 * A server that no longer knows the user ends the session.
 */
export const loadMyTickets = async (signal: AbortSignal): Promise<TaskResult<Ticket[]>> => {
  const user = selectUserEmail(store.getState());
  if (!user) return { ok: false, error: 'Log in to see your tickets' };

  try {
    const { tickets } = await api.tickets.list(user, signal);
    track('tickets_opened', { count: tickets.length });
    return success(tickets);
  } catch (error) {
    if (error instanceof HttpError && error.status === 401) {
      logOut({ reason: 'expired' });
      return failure(new Error('Please log in again'), signal);
    }
    return failure(error, signal);
  }
};
