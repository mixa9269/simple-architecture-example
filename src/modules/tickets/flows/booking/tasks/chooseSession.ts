import { track } from '~/lib/analytics';
import { selectSessions } from '../entities/bookingSelectors';
import { bookingStore } from '../entities/bookingStore';

/** Picks a session of the chosen cinema; the taken seats differ, so the seat is chosen again. */
export const chooseSession = (sessionId: string) => {
  const state = bookingStore.getState();
  const session = selectSessions(state).find((item) => item.id === sessionId);
  if (!session || state.showId === null) return;
  bookingStore.setState({ sessionId, seat: null });
  track('session_selected', { showId: state.showId, date: session.date, time: session.time });
};
