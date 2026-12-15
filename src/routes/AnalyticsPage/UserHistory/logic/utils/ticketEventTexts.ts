import type { EventTexts } from '../../types';
import { quote } from './quote';

/** Buying a cinema ticket in words: the steps of the flow and how it ended. */
export const ticketEventTexts = {
  ticket_booking_started: ({ showName }) => ({
    title: `Started buying a ticket for ${quote(showName)}`,
    color: 'grape',
  }),
  ticket_login_required: ({ showName }) => ({
    title: `Tried to buy a ticket for ${quote(showName)} as a guest`,
    details: 'sent to the login page',
    color: 'orange',
  }),
  cinema_selected: ({ cinema }) => ({ title: `Chose the cinema ${cinema}`, color: 'grape' }),
  session_selected: ({ date, time }) => ({ title: `Chose the session on ${date} at ${time}`, color: 'grape' }),
  seat_selected: ({ seat }) => ({ title: `Chose seat ${seat}`, color: 'grape' }),
  ticket_purchased: ({ showName, cinema, date, time, seat }) => ({
    title: `Bought a ticket for ${quote(showName)}`,
    details: `${cinema}, ${date} at ${time}, seat ${seat}`,
    color: 'teal',
  }),
  ticket_purchase_failed: ({ error }) => ({ title: 'Could not buy a ticket', details: error, color: 'red' }),
  tickets_opened: ({ count }) => ({
    title: count === 1 ? 'Saw 1 upcoming show' : `Saw ${count} upcoming shows`,
    details: 'on the tickets page',
    color: 'grape',
  }),
} satisfies Partial<EventTexts>;
