import { act, renderHook } from '@testing-library/react';
import { createElement, type ReactNode } from 'react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { store } from '~/entities/store';
import { makeShow } from '~/testUtils/fixtures';
import type { BookingOptions } from '~types/tickets';
import { bookingStore, EMPTY_BOOKING, type BookingState } from '../entities/bookingStore';

export const SHOW = makeShow({ id: 5, name: 'Dark' });

/** Two cinemas; Aurora has two sessions on one day and one the next, C5 taken at 19:45. */
export const OPTIONS: BookingOptions = {
  show: SHOW,
  cinemas: [
    {
      id: 'aurora',
      name: 'Aurora',
      address: '12 Riverside Ave',
      hall: { rows: ['A', 'B', 'C'], seatsPerRow: 6 },
      sessions: [
        { id: 'aurora_2026-12-16_16:30', cinemaId: 'aurora', date: '2026-12-16', time: '16:30', takenSeats: [] },
        { id: 'aurora_2026-12-16_19:45', cinemaId: 'aurora', date: '2026-12-16', time: '19:45', takenSeats: ['C5'] },
        { id: 'aurora_2026-12-17_13:00', cinemaId: 'aurora', date: '2026-12-17', time: '13:00', takenSeats: [] },
      ],
    },
    {
      id: 'loft',
      name: 'Loft Cinema',
      address: '3 Old Mill Ln',
      hall: { rows: ['A', 'B'], seatsPerRow: 4 },
      sessions: [{ id: 'loft_2026-12-16_22:10', cinemaId: 'loft', date: '2026-12-16', time: '22:10', takenSeats: [] }],
    },
  ],
};

/** Every choice made: Aurora, 19:45, seat C6. */
export const CHOSEN: Partial<BookingState> = {
  cinemaId: 'aurora',
  sessionId: 'aurora_2026-12-16_19:45',
  seat: 'C6',
};

/** Puts the flow's store into a state, as the tasks would (loaded options + the given choices). */
export function setBooking(state: Partial<BookingState> = {}) {
  act(() => bookingStore.setState({ ...EMPTY_BOOKING, showId: 5, options: OPTIONS, status: 'ready', ...state }));
}

/**
 * renderHook inside the app store and a router at `url`, under the flow's route (useParams works);
 * after leaving the flow the hook renders on, so the new location can be checked.
 */
export function renderHookInFlow<T>(hook: () => T, url: string) {
  const wrapper = ({ children }: { children: ReactNode }) =>
    createElement(Provider, {
      store,
      children: createElement(MemoryRouter, {
        initialEntries: [url],
        children: createElement(
          Routes,
          null,
          createElement(Route, { path: '/book/:showId/*', element: children }),
          createElement(Route, { path: '*', element: children }),
        ),
      }),
    });
  return renderHook(() => ({ ...hook(), location: useLocation() }), { wrapper });
}
