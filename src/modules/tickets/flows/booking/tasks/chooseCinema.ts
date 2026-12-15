import { track } from '~/lib/analytics';
import { selectCinemas } from '../entities/bookingSelectors';
import { bookingStore } from '../entities/bookingStore';

/** Picks a cinema; its sessions differ, so the session and the seat are chosen again. */
export const chooseCinema = (cinemaId: string) => {
  const state = bookingStore.getState();
  const cinema = selectCinemas(state).find((item) => item.id === cinemaId);
  if (!cinema || state.showId === null) return;
  bookingStore.setState({ cinemaId, sessionId: null, seat: null });
  track('cinema_selected', { showId: state.showId, cinema: cinema.name });
};
