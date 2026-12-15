import type { BookingCinema, Session } from '~types/tickets';
import type { BookingState } from './bookingStore';

const NO_CINEMAS: BookingCinema[] = [];
const NO_SESSIONS: Session[] = [];
const NO_SEATS: string[] = [];

// Selectors return primitives or references kept in the store, so `useStore` re-renders only on change.

export const selectShowId = (state: BookingState) => state.showId;
export const selectStatus = (state: BookingState) => state.status;
export const selectError = (state: BookingState) => state.error;
export const selectShow = (state: BookingState) => state.options?.show ?? null;
export const selectCinemas = (state: BookingState) => state.options?.cinemas ?? NO_CINEMAS;

export const selectCinemaId = (state: BookingState) => state.cinemaId;
export const selectSessionId = (state: BookingState) => state.sessionId;
export const selectSeat = (state: BookingState) => state.seat;

/** The chosen cinema, with its hall and sessions. */
export const selectCinema = (state: BookingState) =>
  selectCinemas(state).find((cinema) => cinema.id === state.cinemaId) ?? null;

export const selectSessions = (state: BookingState) => selectCinema(state)?.sessions ?? NO_SESSIONS;

/** The chosen session of the chosen cinema. */
export const selectSession = (state: BookingState) =>
  selectSessions(state).find((session) => session.id === state.sessionId) ?? null;

export const selectHall = (state: BookingState) => selectCinema(state)?.hall ?? null;
export const selectTakenSeats = (state: BookingState) => selectSession(state)?.takenSeats ?? NO_SEATS;
