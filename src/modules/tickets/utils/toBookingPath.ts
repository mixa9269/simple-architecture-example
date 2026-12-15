/** The steps of buying a ticket, in order; each one is a screen of the booking flow. */
export const BOOKING_STEPS = ['cinema', 'session', 'seat', 'summary'] as const;

export type BookingStep = (typeof BOOKING_STEPS)[number];

/** The address of the booking flow for a show: its start, or one of its steps. */
export const toBookingPath = (showId: number, step?: BookingStep): string =>
  step ? `/book/${showId}/${step}` : `/book/${showId}`;
