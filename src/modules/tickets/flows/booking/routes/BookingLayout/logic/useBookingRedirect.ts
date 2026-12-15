import { useSelector } from 'react-redux';
import { useLocation } from 'react-router';
import { useStore } from 'zustand';
import { selectIsLoggedIn } from '~/entities/session/sessionSlice';
import { toBookingPath, type BookingStep } from '~/modules/tickets/utils/toBookingPath';
import { selectCinemaId, selectSeat, selectSessionId } from '../../../entities/bookingSelectors';
import { bookingStore } from '../../../entities/bookingStore';
import { findMissingStep } from './utils/findMissingStep';

export interface Redirect {
  to: string;
  state?: unknown;
}

/**
 * Where the flow must send the user instead of the current screen, or null:
 * a guest logs in first (and comes back), an unknown show goes home,
 * a step opened without the earlier choices (a reload, a typed address) goes to the first missing one.
 */
export function useBookingRedirect(showId: number | null, step: BookingStep | null): Redirect | null {
  const isLoggedIn = useSelector(selectIsLoggedIn);
  const { pathname } = useLocation();
  const cinemaId = useStore(bookingStore, selectCinemaId);
  const sessionId = useStore(bookingStore, selectSessionId);
  const seat = useStore(bookingStore, selectSeat);

  if (showId === null) return { to: '/' };
  if (!isLoggedIn) return { to: '/login', state: { from: pathname } };
  if (step === null) return { to: toBookingPath(showId, 'cinema') };
  const missing = findMissingStep(step, { cinemaId, sessionId, seat });
  return missing ? { to: toBookingPath(showId, missing) } : null;
}
