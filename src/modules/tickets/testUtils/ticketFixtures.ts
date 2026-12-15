import { makeShow } from '~/testUtils/fixtures';
import type { Ticket } from '~types/tickets';

/** A ticket for "Dark" (show 5): Aurora, Wed 16 Dec 2026 at 19:45, seat C6. */
export const makeTicket = (overrides: Partial<Ticket> = {}): Ticket => ({
  id: 't1',
  show: makeShow({ id: 5, name: 'Dark' }),
  cinema: { id: 'aurora', name: 'Aurora', address: '12 Riverside Ave' },
  date: '2026-12-16',
  time: '19:45',
  seat: 'C6',
  boughtAt: 1,
  ...overrides,
});
