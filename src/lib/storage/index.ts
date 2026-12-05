import { session } from './adapters/session';

/**
 * The device storage, one module per kind of data (like `api.*` for the server).
 * Tasks call `storage.session.read()`; the keys and localStorage stay hidden behind it.
 */
export const storage = { session };
