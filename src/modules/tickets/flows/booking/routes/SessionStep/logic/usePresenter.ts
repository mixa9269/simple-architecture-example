import { useMemo } from 'react';
import { useNavigate } from 'react-router';
import { useStore } from 'zustand';
import { selectCinema, selectSessionId, selectSessions } from '../../../entities/bookingSelectors';
import { bookingStore } from '../../../entities/bookingStore';
import { chooseSession } from '../../../tasks/chooseSession';
import { groupSessionsByDate } from './utils/groupSessionsByDate';

/** Step 2: the sessions of the chosen cinema by day; choosing one opens its hall. */
export function usePresenter() {
  const cinema = useStore(bookingStore, selectCinema);
  const sessions = useStore(bookingStore, selectSessions);
  const chosenId = useStore(bookingStore, selectSessionId);
  const navigate = useNavigate();
  const days = useMemo(() => groupSessionsByDate(sessions, chosenId), [sessions, chosenId]);

  return {
    cinemaName: cinema?.name ?? '',
    days,
    isEmpty: days.length === 0,
    onChoose: (sessionId: string) => {
      chooseSession(sessionId);
      navigate('../seat', { relative: 'path' });
    },
  };
}
