import type { EventTexts } from '../../types';
import { quote } from './quote';

const found = (total: number) => `${total} ${total === 1 ? 'show' : 'shows'}`;

/** The search in words: what was asked, and what the user got. */
export const searchEventTexts = {
  search_submitted: ({ query }) => ({ title: `Searched for ${quote(query)}`, color: 'blue' }),
  search_cleared: () => ({ title: 'Cleared the search field', color: 'gray' }),
  search_restored: ({ query, genre, page }) => ({
    // From the URL: a shared link, a reload, or a return (e.g. after logging in).
    title: `Opened the search for ${quote(query)} from the URL`,
    details: [genre && `genre ${genre}`, page > 1 && `page ${page}`].filter(Boolean).join(', ') || undefined,
    color: 'blue',
  }),
  search_completed: ({ query, genre, page, total, shown }) =>
    total === 0
      ? { title: `Nothing found for ${quote(query)}`, color: 'orange' }
      : {
          title: `${found(total)} found for ${quote(query)}`,
          details: [genre && `${shown} in ${genre}`, page > 1 && `page ${page}`]
            .filter(Boolean)
            .join(', ') || undefined,
          color: 'gray',
        },
  search_failed: ({ query, error }) => ({
    title: `The search for ${quote(query)} failed`,
    details: error,
    color: 'red',
  }),
  search_retried: ({ query }) => ({ title: `Retried the search for ${quote(query)}`, color: 'blue' }),
  genre_selected: ({ query, genre }) => ({
    title: genre ? `Filtered ${quote(query)} by ${genre}` : `Showed all genres of ${quote(query)}`,
    color: 'blue',
  }),
  page_changed: ({ query, page }) => ({ title: `Went to page ${page} of ${quote(query)}`, color: 'blue' }),
} satisfies Partial<EventTexts>;
