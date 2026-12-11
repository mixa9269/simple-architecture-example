import type { ServerMessage } from '~types/api';

export type ServerEventSubscriber = (message: ServerMessage) => void;

/** Who listens to the server's messages right now (the open live streams). Get/set only. */
const subscriber = new Set<ServerEventSubscriber>();

/** Adds a subscriber; returns the function that removes it. */
export function addServerEventSubscriber(listener: ServerEventSubscriber): () => void {
  subscriber.add(listener);
  return () => subscriber.delete(listener);
}

export function listServerEventSubscribers(): ServerEventSubscriber[] {
  return [...subscriber];
}

/** Tests only: nobody listens. */
export function clearServerEventSubscribers() {
  subscriber.clear();
}
