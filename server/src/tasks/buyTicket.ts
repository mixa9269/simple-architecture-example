import type { BuyTicketAnswer, BuyTicketRequest, Hall } from '~types/tickets';
import { addTicket, createTicketId } from '~/entities/tickets';
import { badRequest, failure, success, type ServerTaskResult } from '~/lib/taskResult';
import { mapShow } from '~/tvmaze/mapShow';
import { tvmaze } from '~/tvmaze/tvmaze';
import { findSession } from './listSessions';
import { loadCached } from './loadCached';
import { requireUser } from './requireUser';

/** `C7` → is there such a seat in the hall? Only the canonical form counts (`C07` is not a seat). */
const hasSeat = (hall: Hall, seat: string): boolean => {
  const number = Number(seat.slice(1));
  const isInHall = hall.rows.includes(seat[0]) && number >= 1 && number <= hall.seatsPerRow;
  return isInHall && seat === `${seat[0]}${number}`;
};

/**
 * Buys a ticket for the user: the session must be on sale and the seat free.
 * No payment (mock): the ticket is stored and the seat becomes taken for everyone.
 */
export const buyTicket = async (
  email: string | null,
  request: BuyTicketRequest,
): Promise<ServerTaskResult<BuyTicketAnswer>> => {
  try {
    const user = requireUser(email, 'Log in to buy tickets');
    if (!user.ok) return user;

    const found = findSession(request.sessionId, Date.now());
    if (!found) return badRequest('This session is not on sale');
    const { cinema, session } = found;
    if (!hasSeat(cinema.hall, request.seat)) return badRequest(`There is no seat ${request.seat}`);
    if (session.takenSeats.includes(request.seat)) return badRequest(`Seat ${request.seat} is taken`);

    const show = mapShow(
      await loadCached(`show:${request.showId}`, () => tvmaze.shows.get(request.showId)),
    );
    const ticket = {
      id: createTicketId(),
      show,
      cinema: { id: cinema.id, name: cinema.name, address: cinema.address },
      date: session.date,
      time: session.time,
      seat: request.seat,
      boughtAt: Date.now(),
    };
    addTicket(user.data, { ticket, sessionId: session.id });
    return success({ ticket });
  } catch (error) {
    return failure(error);
  }
};
