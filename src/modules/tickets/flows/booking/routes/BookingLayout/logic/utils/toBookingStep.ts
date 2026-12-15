import { BOOKING_STEPS, type BookingStep } from '~/modules/tickets/utils/toBookingPath';

/** A step from the address ("seat"), or null for the flow's start or an unknown step. */
export const toBookingStep = (value: string | undefined): BookingStep | null =>
  BOOKING_STEPS.find((step) => step === value) ?? null;
