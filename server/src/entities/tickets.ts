import type { Ticket } from '~types/tickets';

/** A stored ticket: the ticket and the session it is for. */
export interface TicketEntry {
  ticket: Ticket;
  sessionId: string;
}

/** In-memory tickets of every user: email → entries. Get/set only; rules live in tasks. */
const tickets: Record<string, TicketEntry[]> = {};
let nextId = 1;

/** A new ticket id; ids never repeat while the server runs. */
export function createTicketId(): string {
  return `t${nextId++}`;
}

export function addTicket(email: string, entry: TicketEntry) {
  tickets[email] = [...(tickets[email] ?? []), entry];
}

/** The user's entries, in no particular order. */
export function listTickets(email: string): TicketEntry[] {
  return tickets[email] ?? [];
}

/** Every user's entries (to know which seats are taken). */
export function listAllTickets(): TicketEntry[] {
  return Object.values(tickets).flat();
}

/** Tests only: start with no tickets. */
export function clearTickets() {
  for (const email of Object.keys(tickets)) delete tickets[email];
  nextId = 1;
}
