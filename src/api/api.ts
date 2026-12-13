import { analytics } from './analytics';
import { auth } from './auth';
import { favorites } from './favorites';
import { serverEvents } from './serverEvents';
import { shows } from './shows';

/**
 * Our backend, grouped by domain: `await api.favorites.toggle(id)`.
 * Only tasks call it (see .claude/rules/sa/sa-api-layer.md).
 */
export const api = { auth, shows, favorites, serverEvents, analytics };

/** A non-2xx answer (`status` + the server's message); tasks may branch on it, e.g. 401. */
export { HttpError } from './callApi';
