import type { BookingState } from '../../../../entities/bookingStore';
import { BOOKING_STEPS, type BookingStep } from '~/modules/tickets/utils/toBookingPath';

export type BookingChoices = Pick<BookingState, 'cinemaId' | 'sessionId' | 'seat'>;

/** What each step chooses (the summary only shows the choices). */
const CHOICE_OF: Record<BookingStep, keyof BookingChoices | null> = {
  cinema: 'cinemaId',
  session: 'sessionId',
  seat: 'seat',
  summary: null,
};

/** The first earlier step whose choice is missing, so `step` can't be shown yet; null when it can. */
export const findMissingStep = (step: BookingStep, choices: BookingChoices): BookingStep | null => {
  const earlier = BOOKING_STEPS.slice(0, BOOKING_STEPS.indexOf(step));
  return (
    earlier.find((item) => {
      const choice = CHOICE_OF[item];
      return choice !== null && choices[choice] === null;
    }) ?? null
  );
};
