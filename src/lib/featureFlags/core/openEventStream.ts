/** What to do with each named event of a stream; `data` is the event's JSON, parsed. */
export type EventHandlers = Record<string, (data: unknown) => void>;

/**
 * Listens to a Server-Sent Events stream (`EventSource`): reconnects by itself after a drop.
 * Malformed events are skipped. Returns `close()`; a no-op where `EventSource` is missing.
 */
export const openEventStream = (url: string, handlers: EventHandlers): (() => void) => {
  if (typeof EventSource === 'undefined') return () => {};

  const source = new EventSource(url);
  for (const [event, handle] of Object.entries(handlers)) {
    source.addEventListener(event, (message) => {
      try {
        handle(JSON.parse((message as MessageEvent<string>).data));
      } catch {
        // Not JSON: skip it, the next event brings the whole state again.
      }
    });
  }
  return () => source.close();
};
