import type { BuyTicketAnswer, BuyTicketRequest, TicketsAnswer } from '~types/tickets';
import { callApi } from './callApi';

/** /api/tickets — the tickets of the given user, kept on the server. */
export const tickets = {
  /** The user's upcoming tickets, earliest first. */
  list: (user: string, signal?: AbortSignal) =>
    callApi<TicketsAnswer>('/api/tickets', { user, signal }),

  /** Buys a seat for a session; the server checks that both exist and the seat is free. */
  buy: (user: string, request: BuyTicketRequest) =>
    callApi<BuyTicketAnswer>('/api/tickets', { method: 'POST', user, body: request }),
};
