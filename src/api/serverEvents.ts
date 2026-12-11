import type { ServerMessage } from '~types/api';
import { openEventStream } from './openEventStream';

/** /api/events — one live stream for everything the server pushes (sorted by `type` in a task). */
export const serverEvents = {
  /** Every message: the current state at once, then each change. Returns `stop`. */
  listen: (onMessage: (message: ServerMessage) => void) =>
    openEventStream<ServerMessage>('/api/events', onMessage),
};
