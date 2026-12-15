import type { TicketsAnswer } from '~types/tickets';
import { listTickets } from '~/entities/tickets';
import { failure, success, type ServerTaskResult } from '~/lib/taskResult';
import { sessionStart } from './listSessions';
import { requireUser } from './requireUser';

/** The user's tickets for sessions that haven't started yet, earliest first. */
export const getUpcomingTickets = (email: string | null): ServerTaskResult<TicketsAnswer> => {
  try {
    const user = requireUser(email, 'Log in to see your tickets');
    if (!user.ok) return user;

    const now = Date.now();
    const tickets = listTickets(user.data)
      .map(({ ticket }) => ({ ticket, startsAt: sessionStart(ticket.date, ticket.time) }))
      .filter(({ startsAt }) => startsAt > now)
      .sort((a, b) => a.startsAt - b.startsAt)
      .map(({ ticket }) => ticket);
    return success({ tickets });
  } catch (error) {
    return failure(error);
  }
};
