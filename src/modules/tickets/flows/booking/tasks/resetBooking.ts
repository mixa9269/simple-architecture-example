import { bookingStore, EMPTY_BOOKING } from '../entities/bookingStore';

/** Leaves the flow: the choices are forgotten. */
export const resetBooking = () => bookingStore.setState(EMPTY_BOOKING);
