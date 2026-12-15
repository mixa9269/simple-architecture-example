import type { Session } from '~types/tickets';
import { formatSessionDate } from '~/modules/tickets/utils/formatSessionDate';

export interface SessionDay {
  date: string;
  label: string;
  sessions: { id: string; time: string; isChosen: boolean }[];
}

/** The sessions as days with their times, in the server's order; the chosen one is marked. */
export const groupSessionsByDate = (sessions: Session[], chosenId: string | null): SessionDay[] => {
  const days = new Map<string, SessionDay>();
  for (const { id, date, time } of sessions) {
    const day = days.get(date) ?? { date, label: formatSessionDate(date), sessions: [] };
    day.sessions.push({ id, time, isChosen: id === chosenId });
    days.set(date, day);
  }
  return [...days.values()];
};
