import type { Session } from '~types/tickets';
import { findCinema, SESSION_TIMES, type CinemaEntry } from '~/entities/cinemas';
import { listAllTickets } from '~/entities/tickets';

/** How many days ahead (today included) the cinemas sell tickets. */
export const SALE_DAYS = 3;

const pad = (value: number) => String(value).padStart(2, '0');

/** The local calendar date of `ms` plus `days`: YYYY-MM-DD. */
const dateAfter = (ms: number, days: number) => {
  const date = new Date(ms);
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

/** When a session starts, in ms; date and time are the server's local time. */
export const sessionStart = (date: string, time: string): number =>
  new Date(`${date}T${time}:00`).getTime();

/** The seats nobody can buy for this session: sold elsewhere (mock) or bought here. */
const takenSeats = (cinema: CinemaEntry, sessionId: string): string[] => [
  ...cinema.soldElsewhere,
  ...listAllTickets()
    .filter((entry) => entry.sessionId === sessionId)
    .map((entry) => entry.ticket.seat),
];

/** The cinema's sessions that haven't started yet, for the next SALE_DAYS days, earliest first. */
export const listSessions = (cinema: CinemaEntry, now: number): Session[] =>
  Array.from({ length: SALE_DAYS }, (_, day) => dateAfter(now, day))
    .flatMap((date) => SESSION_TIMES.map((time) => ({ date, time })))
    .filter(({ date, time }) => sessionStart(date, time) > now)
    .map(({ date, time }) => {
      const id = `${cinema.id}_${date}_${time}`;
      return { id, cinemaId: cinema.id, date, time, takenSeats: takenSeats(cinema, id) };
    });

/** A session on sale now, with its cinema; null for an unknown, past or made-up id. */
export const findSession = (
  sessionId: string,
  now: number,
): { cinema: CinemaEntry; session: Session } | null => {
  const cinema = findCinema(sessionId.split('_')[0]);
  const session = cinema && listSessions(cinema, now).find((item) => item.id === sessionId);
  return cinema && session ? { cinema, session } : null;
};
