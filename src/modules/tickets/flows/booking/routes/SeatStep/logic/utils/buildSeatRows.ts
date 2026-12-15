import type { Hall } from '~types/tickets';

export interface SeatRow {
  row: string;
  seats: { id: string; number: number; label: string; isTaken: boolean; isChosen: boolean }[];
}

/** The hall as rows of seats (`C7`): which are taken, which one the user chose. */
export const buildSeatRows = (hall: Hall, takenSeats: string[], chosen: string | null): SeatRow[] =>
  hall.rows.map((row) => ({
    row,
    seats: Array.from({ length: hall.seatsPerRow }, (_, index) => {
      const id = `${row}${index + 1}`;
      const isTaken = takenSeats.includes(id);
      const label = isTaken ? `Seat ${id}, taken` : `Seat ${id}`;
      return { id, number: index + 1, label, isTaken, isChosen: id === chosen };
    }),
  }));
