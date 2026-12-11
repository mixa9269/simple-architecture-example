import { listFeatureFlags } from '~/entities/featureFlags';
import {
  addServerEventSubscriber,
  type ServerEventSubscriber,
} from '~/entities/serverEventSubscribers';

/**
 * Starts sending the server's messages to `listener`: the current state at once (the flags),
 * then every change. Returns the function that stops it (e.g. when the client disconnects).
 */
export const subscribeToServerEvents = (listener: ServerEventSubscriber): (() => void) => {
  const unsubscribe = addServerEventSubscriber(listener);
  listener({ type: 'feature-flags', flags: listFeatureFlags() });
  return unsubscribe;
};
