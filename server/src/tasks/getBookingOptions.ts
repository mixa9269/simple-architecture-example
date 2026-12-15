import type { BookingCinema, BookingOptions } from '~types/tickets';
import { listCinemas, type CinemaEntry } from '~/entities/cinemas';
import { failure, success, type ServerTaskResult } from '~/lib/taskResult';
import { mapShow } from '~/tvmaze/mapShow';
import { tvmaze } from '~/tvmaze/tvmaze';
import { loadCached } from './loadCached';
import { listSessions } from './listSessions';

/** A cinema as the flow sees it: its hall and the sessions on sale (the mock sales stay inside `takenSeats`). */
const toBookingCinema = (cinema: CinemaEntry, now: number): BookingCinema => ({
  id: cinema.id,
  name: cinema.name,
  address: cinema.address,
  hall: cinema.hall,
  sessions: listSessions(cinema, now),
});

/** Everything the booking flow of a show needs: the show, the cinemas, their halls and sessions on sale. */
export const getBookingOptions = async (
  showId: number,
): Promise<ServerTaskResult<BookingOptions>> => {
  try {
    const show = mapShow(await loadCached(`show:${showId}`, () => tvmaze.shows.get(showId)));
    const now = Date.now();
    return success({ show, cinemas: listCinemas().map((cinema) => toBookingCinema(cinema, now)) });
  } catch (error) {
    return failure(error);
  }
};
