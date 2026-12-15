import { createStore } from 'zustand/vanilla';
import type { BookingOptions } from '~types/tickets';

/** Loading what can be booked for the show: the cinemas, their halls and sessions. */
export type BookingStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface BookingState {
  showId: number | null;
  options: BookingOptions | null;
  status: BookingStatus;
  error: string | null;
  /** The user's choices, step by step; a choice clears the ones after it. */
  cinemaId: string | null;
  sessionId: string | null;
  seat: string | null;
}

export const EMPTY_BOOKING: BookingState = {
  showId: null,
  options: null,
  status: 'idle',
  error: null,
  cinemaId: null,
  sessionId: null,
  seat: null,
};

/**
 * The booking flow: a local store shared by its screens (each step reads the earlier choices).
 * Get/set only: the flow's tasks write it, the presenters read it through selectors.
 * Not persisted: after a reload the flow starts again from the first step.
 */
export const bookingStore = createStore<BookingState>()(() => EMPTY_BOOKING);
