import { apiUrl } from './callApi';

/**
 * Listens to a Server-Sent Events stream of our backend (`EventSource`, reconnects by itself
 * after a drop): every message's JSON goes to `onMessage`, malformed ones are skipped.
 * Returns `stop()`; a no-op where `EventSource` is missing (old browsers, jsdom).
 */
export const openEventStream = <T>(path: string, onMessage: (data: T) => void): (() => void) => {
  if (typeof EventSource === 'undefined') return () => {};

  const source = new EventSource(apiUrl(path));
  source.addEventListener('message', (message) => {
    let data: T;
    try {
      data = JSON.parse(message.data);
    } catch {
      return; // Not JSON: skip it, the server sends the whole state again on reconnect.
    }
    onMessage(data);
  });
  return () => source.close();
};
