// Cinema tickets: the booking flow and the user's tickets (part of the API contract, types only).
import type { Show } from './api';

/** A cinema of the (mock) chain. */
export interface Cinema {
  id: string;
  name: string;
  address: string;
}

/** The seats of a cinema's hall: rows A, B, … with seats 1…seatsPerRow; a seat id is `C7`. */
export interface Hall {
  rows: string[];
  seatsPerRow: number;
}

/** A screening; date and time are the cinema's local time, shown as they are. */
export interface Session {
  /** `<cinemaId>_<date>_<time>`, made by the server. */
  id: string;
  cinemaId: string;
  /** YYYY-MM-DD */
  date: string;
  /** HH:MM */
  time: string;
  /** Seat ids nobody can buy any more. */
  takenSeats: string[];
}

/** A cinema with its hall and its upcoming sessions. */
export interface BookingCinema extends Cinema {
  hall: Hall;
  sessions: Session[];
}

/** GET /api/booking/:showId — everything the booking flow needs. */
export interface BookingOptions {
  show: Show;
  cinemas: BookingCinema[];
}

/** POST /api/tickets (X-User-Email) */
export interface BuyTicketRequest {
  showId: number;
  sessionId: string;
  seat: string;
}

/** A bought ticket. */
export interface Ticket {
  id: string;
  show: Show;
  cinema: Cinema;
  date: string;
  time: string;
  seat: string;
  /** ms since the epoch */
  boughtAt: number;
}

/** Answer of POST /api/tickets */
export interface BuyTicketAnswer {
  ticket: Ticket;
}

/** GET /api/tickets — the user's upcoming tickets, earliest first. */
export interface TicketsAnswer {
  tickets: Ticket[];
}
