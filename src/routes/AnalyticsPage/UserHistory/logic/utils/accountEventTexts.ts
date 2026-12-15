import type { EventTexts } from '../../types';
import { describePage } from './describePage';

/** Visits and the account in words. */
export const accountEventTexts = {
  page_viewed: ({ path }) => ({ title: `Opened ${describePage(path)}`, color: 'gray' }),
  login_succeeded: () => ({ title: 'Logged in', color: 'teal' }),
  login_failed: ({ error }) => ({ title: 'Could not log in', details: error, color: 'red' }),
  login_skipped: () => ({ title: 'Chose to continue without logging in', color: 'orange' }),
  logged_out: ({ reason }) =>
    reason === 'expired'
      ? { title: 'Session expired', details: 'the server no longer knew the user', color: 'orange' }
      : { title: 'Logged out', color: 'teal' },
} satisfies Partial<EventTexts>;
