import type { EventTexts } from '../../types';
import { quote } from './quote';

const FROM = { cards: 'the results (cards)', rows: 'the results (rows)', favorites: 'the favorites' };

/** Shows and favorites in words: the signs of interest. */
export const favoriteEventTexts = {
  show_opened: ({ showName, from }) => ({
    title: `Opened ${quote(showName)} on TVmaze`,
    details: `from ${FROM[from]}`,
    color: 'teal',
  }),
  favorite_added: ({ showName }) => ({ title: `Added ${quote(showName)} to favorites`, color: 'yellow' }),
  favorite_removed: ({ showName }) => ({
    title: `Removed ${quote(showName)} from favorites`,
    color: 'yellow',
  }),
  favorite_failed: ({ showName, error }) => ({
    title: `Could not update ${quote(showName)} in favorites`,
    details: error,
    color: 'red',
  }),
  favorite_login_required: ({ showName }) => ({
    title: `Tried to add ${quote(showName)} to favorites as a guest`,
    details: 'sent to the login page',
    color: 'orange',
  }),
  favorites_opened: ({ count }) => ({
    title: 'Opened the favorites',
    details: count === 1 ? '1 show in the list' : `${count} shows in the list`,
    color: 'yellow',
  }),
} satisfies Partial<EventTexts>;
