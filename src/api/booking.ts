import type { BookingOptions } from '~types/tickets';
import { callApi } from './callApi';

/** /api/booking — what can be booked for a show (no user needed). */
export const booking = {
  /** The show, the cinemas with their halls and the sessions on sale. */
  options: (showId: number, signal?: AbortSignal) =>
    callApi<BookingOptions>(`/api/booking/${showId}`, { signal }),
};
