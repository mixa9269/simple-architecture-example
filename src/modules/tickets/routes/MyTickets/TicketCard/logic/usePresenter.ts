import { formatSessionTime } from '~/modules/tickets/utils/formatSessionTime';
import type { Props } from '../types';

export function usePresenter(props: Props) {
  const { show, cinema, date, time, seat } = props.ticket;

  return {
    showName: show.name,
    imageUrl: show.imageUrl,
    when: formatSessionTime(date, time),
    place: `${cinema.name}, ${cinema.address}`,
    seat: `Seat ${seat}`,
  };
}
