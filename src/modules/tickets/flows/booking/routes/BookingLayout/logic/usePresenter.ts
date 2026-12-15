import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useMatch, useNavigate, useParams } from 'react-router';
import { useStore } from 'zustand';
import { selectIsLoggedIn } from '~/entities/session/sessionSlice';
import { BOOKING_STEPS, toBookingPath } from '~/modules/tickets/utils/toBookingPath';
import { selectError, selectShow, selectStatus } from '../../../entities/bookingSelectors';
import { bookingStore } from '../../../entities/bookingStore';
import { resetBooking } from '../../../tasks/resetBooking';
import { startBooking } from '../../../tasks/startBooking';
import { toBookingStep } from './utils/toBookingStep';
import { toShowId } from './utils/toShowId';
import { useBookingRedirect } from './useBookingRedirect';

/** The flow's frame: loads what can be booked, guards the steps, and shows where the user is. */
export function usePresenter() {
  const showId = toShowId(useParams().showId);
  const step = toBookingStep(useMatch('/book/:showId/:step')?.params.step);
  const isLoggedIn = useSelector(selectIsLoggedIn);
  const navigate = useNavigate();
  const redirect = useBookingRedirect(showId, step);
  const status = useStore(bookingStore, selectStatus);
  const error = useStore(bookingStore, selectError);
  const show = useStore(bookingStore, selectShow);

  // The flow lives while this frame is mounted: leaving it forgets the choices.
  useEffect(() => {
    if (showId === null || !isLoggedIn) return undefined;
    const controller = new AbortController();
    void startBooking(showId, controller.signal);
    return () => {
      controller.abort();
      resetBooking();
    };
  }, [showId, isLoggedIn]);

  const active = step ? BOOKING_STEPS.indexOf(step) : 0;

  return {
    redirect,
    status,
    error,
    title: show ? `Tickets for ${show.name}` : 'Buy a ticket',
    active,
    // Back to a step already passed; the next ones open by choosing.
    onStepClick: (index: number) => {
      if (showId !== null && index < active) navigate(toBookingPath(showId, BOOKING_STEPS[index]));
    },
    onCancel: () => navigate('/'),
  };
}
