import type { ServerMessage } from '~types/api';
import { listServerEventSubscribers } from '~/entities/serverEventSubscribers';

/** Sends the message to every open live stream (an inner helper of the tasks that change shared state). */
export const publishServerMessage = (message: ServerMessage) => {
  for (const send of listServerEventSubscribers()) send(message);
};
