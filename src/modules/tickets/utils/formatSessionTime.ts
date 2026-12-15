import { formatSessionDate } from './formatSessionDate';

/** When a session starts, in words: "Wed, 16 Dec · 19:45". */
export const formatSessionTime = (date: string, time: string): string =>
  `${formatSessionDate(date)} · ${time}`;
