import { notifications } from '@mantine/notifications';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useStore } from 'zustand';
import { formatSessionTime } from '~/modules/tickets/utils/formatSessionTime';
import { selectCinema, selectSeat, selectSession, selectShow } from '../../../entities/bookingSelectors';
import { bookingStore } from '../../../entities/bookingStore';
import { buyTicket } from '../../../tasks/buyTicket';

/** Step 4: everything the user chose; buying it leads to their tickets. */
export function usePresenter() {
  const show = useStore(bookingStore, selectShow);
  const cinema = useStore(bookingStore, selectCinema);
  const session = useStore(bookingStore, selectSession);
  const seat = useStore(bookingStore, selectSeat);
  const [isBuying, setIsBuying] = useState(false);
  const navigate = useNavigate();

  const onBuy = async () => {
    if (isBuying) return;
    setIsBuying(true);
    const result = await buyTicket();
    setIsBuying(false);
    if (!result.ok) {
      notifications.show({ color: 'red', title: 'Could not buy the ticket', message: result.error });
      return;
    }
    const { show: bought, seat: boughtSeat } = result.data;
    notifications.show({ color: 'teal', title: 'Ticket bought', message: `${bought.name}, seat ${boughtSeat}` });
    navigate('/tickets');
  };

  return {
    details: [
      { label: 'Show', value: show?.name ?? '' },
      { label: 'Cinema', value: cinema ? `${cinema.name}, ${cinema.address}` : '' },
      { label: 'Time', value: session ? formatSessionTime(session.date, session.time) : '' },
      { label: 'Seat', value: seat ?? '' },
    ],
    isBuying,
    onBuy,
    onChangeSeat: () => navigate('../seat', { relative: 'path' }),
  };
}
