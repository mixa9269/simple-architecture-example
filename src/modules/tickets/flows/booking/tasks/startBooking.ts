import { api } from '~/api/api';
import { failure, success, type TaskResult } from '~/lib/taskResult';
import type { BookingOptions } from '~types/tickets';
import { bookingStore, EMPTY_BOOKING } from '../entities/bookingStore';

/** Opens the flow for a show: forgets earlier choices and loads what can be booked. */
export const startBooking = async (
  showId: number,
  signal: AbortSignal,
): Promise<TaskResult<BookingOptions>> => {
  bookingStore.setState({ ...EMPTY_BOOKING, showId, status: 'loading' });
  try {
    const options = await api.booking.options(showId, signal);
    if (!signal.aborted) bookingStore.setState({ options, status: 'ready' });
    return success(options);
  } catch (error) {
    const result = failure(error, signal);
    if (!signal.aborted && !result.ok) bookingStore.setState({ status: 'error', error: result.error });
    return result;
  }
};
