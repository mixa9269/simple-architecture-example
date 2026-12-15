import { useNavigate } from 'react-router';
import { useStore } from 'zustand';
import { selectCinemaId, selectCinemas } from '../../../entities/bookingSelectors';
import { bookingStore } from '../../../entities/bookingStore';
import { chooseCinema } from '../../../tasks/chooseCinema';

/** Step 1: the cinemas showing the show; choosing one opens its sessions. */
export function usePresenter() {
  const cinemas = useStore(bookingStore, selectCinemas);
  const chosenId = useStore(bookingStore, selectCinemaId);
  const navigate = useNavigate();

  return {
    cinemas: cinemas.map((cinema) => ({
      id: cinema.id,
      name: cinema.name,
      address: cinema.address,
      isChosen: cinema.id === chosenId,
    })),
    onChoose: (cinemaId: string) => {
      chooseCinema(cinemaId);
      navigate('../session', { relative: 'path' });
    },
  };
}
