import { describe, expect, it } from 'vitest';
import { buildSeatRows } from '../buildSeatRows';

describe('buildSeatRows', () => {
  it('lays out the hall and marks taken and chosen seats', () => {
    const rows = buildSeatRows({ rows: ['A', 'B'], seatsPerRow: 3 }, ['A2'], 'B3');

    expect(rows.map((row) => row.row)).toEqual(['A', 'B']);
    expect(rows[0].seats.map((seat) => seat.label)).toEqual(['Seat A1', 'Seat A2, taken', 'Seat A3']);
    expect(rows[0].seats[1].isTaken).toBe(true);
    expect(rows[1].seats[2]).toEqual({
      id: 'B3',
      number: 3,
      label: 'Seat B3',
      isTaken: false,
      isChosen: true,
    });
  });
});
