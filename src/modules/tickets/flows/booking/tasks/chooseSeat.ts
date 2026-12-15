import { track } from '~/lib/analytics';
import { selectTakenSeats } from '../entities/bookingSelectors';
import { bookingStore } from '../entities/bookingStore';

/** Picks a free seat of the chosen session (a taken one can't be picked). */
export const chooseSeat = (seat: string) => {
  const state = bookingStore.getState();
  if (state.sessionId === null || state.showId === null) return;
  if (selectTakenSeats(state).includes(seat)) return;
  bookingStore.setState({ seat });
  track('seat_selected', { showId: state.showId, seat });
};
