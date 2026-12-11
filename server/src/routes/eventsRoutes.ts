import { Router } from 'express';
import { subscribeToServerEvents } from '~/tasks/subscribeToServerEvents';
import { openEventStream } from './openEventStream';

export const eventsRoutes = Router();

// GET /api/events → SSE: ServerMessage events, the current state at once and every change after it.
// One stream for everything the server pushes; the client sorts the messages by `type`.
eventsRoutes.get('/', (_req, res) => {
  let unsubscribe = () => {};
  const send = openEventStream(res, () => unsubscribe());
  unsubscribe = subscribeToServerEvents(send);
});
