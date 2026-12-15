import type { Cinema, Hall } from '~types/tickets';

/** A cinema of the mock chain with its hall and the seats sold elsewhere (box office, other sites). */
export interface CinemaEntry extends Cinema {
  hall: Hall;
  soldElsewhere: string[];
}

const ROWS = ['A', 'B', 'C', 'D', 'E', 'F'];

/** Mock data (HW-6): hardcoded cinemas, the same every day. Get only; rules live in tasks. */
const CINEMAS: CinemaEntry[] = [
  {
    id: 'aurora',
    name: 'Aurora',
    address: '12 Riverside Ave',
    hall: { rows: ROWS, seatsPerRow: 10 },
    soldElsewhere: ['A1', 'A2', 'C5', 'C6', 'E9'],
  },
  {
    id: 'galaxy',
    name: 'Galaxy IMAX',
    address: '48 Market St',
    hall: { rows: [...ROWS, 'G', 'H'], seatsPerRow: 12 },
    soldElsewhere: ['D6', 'D7', 'D8', 'H1'],
  },
  {
    id: 'loft',
    name: 'Loft Cinema',
    address: '3 Old Mill Ln',
    hall: { rows: ROWS.slice(0, 4), seatsPerRow: 8 },
    soldElsewhere: ['B4', 'B5'],
  },
];

/** Session start times, every day, in every cinema. */
export const SESSION_TIMES = ['13:00', '16:30', '19:45', '22:10'];

export function listCinemas(): CinemaEntry[] {
  return CINEMAS;
}

export function findCinema(id: string): CinemaEntry | undefined {
  return CINEMAS.find((cinema) => cinema.id === id);
}
