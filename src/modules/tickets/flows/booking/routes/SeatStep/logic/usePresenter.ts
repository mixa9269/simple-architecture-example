import { useMemo } from 'react';
import { useNavigate } from 'react-router';
import { useStore } from 'zustand';
import { selectHall, selectSeat, selectTakenSeats } from '../../../entities/bookingSelectors';
import { bookingStore } from '../../../entities/bookingStore';
import { chooseSeat } from '../../../tasks/chooseSeat';
import { buildSeatRows } from './utils/buildSeatRows';

/** Step 3: the hall of the chosen session; the user picks a free seat, then continues. */
export function usePresenter() {
  const hall = useStore(bookingStore, selectHall);
  const takenSeats = useStore(bookingStore, selectTakenSeats);
  const seat = useStore(bookingStore, selectSeat);
  const navigate = useNavigate();
  const rows = useMemo(
    () => (hall ? buildSeatRows(hall, takenSeats, seat) : []),
    [hall, takenSeats, seat],
  );

  return {
    rows,
    seat,
    canContinue: seat !== null,
    onChoose: chooseSeat,
    onContinue: () => navigate('../summary', { relative: 'path' }),
  };
}
