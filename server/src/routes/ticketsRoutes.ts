import { Router } from 'express';
import { buyTicket } from '~/tasks/buyTicket';
import { getUpcomingTickets } from '~/tasks/getUpcomingTickets';
import { parseTicketRequest } from './parseTicketRequest';
import { parseUserEmail } from './parseUserEmail';
import { sendResult } from './sendResult';

export const ticketsRoutes = Router();

// GET /api/tickets (X-User-Email) → TicketsAnswer: the user's upcoming tickets
ticketsRoutes.get('/', (req, res) => {
  sendResult(res, getUpcomingTickets(parseUserEmail(req)));
});

// POST /api/tickets { showId, sessionId, seat } (X-User-Email) → BuyTicketAnswer
ticketsRoutes.post('/', async (req, res) => {
  const request = parseTicketRequest(req.body);
  sendResult(res, request.ok ? await buyTicket(parseUserEmail(req), request.data) : request);
});
