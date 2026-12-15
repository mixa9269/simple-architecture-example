import type { AnalyticsEvent } from '~types/analytics';
import type { EventText, EventTexts } from '../../types';
import { accountEventTexts } from './accountEventTexts';
import { favoriteEventTexts } from './favoriteEventTexts';
import { searchEventTexts } from './searchEventTexts';
import { ticketEventTexts } from './ticketEventTexts';

/** Every tracked event has its text: a missing one is a type error here. */
const TEXTS: EventTexts = {
  ...searchEventTexts,
  ...favoriteEventTexts,
  ...ticketEventTexts,
  ...accountEventTexts,
};

/**
 * A tracked action in words: "Searched for “house”".
 * The server keeps any well-formed name, so an unknown one (e.g. from a newer client) still shows.
 */
export const describeEvent = (event: AnalyticsEvent): EventText => {
  const describe = TEXTS[event.name] as ((props: unknown) => EventText) | undefined;
  return describe ? describe(event.props) : { title: `Unknown action ${event.name}`, color: 'gray' };
};
