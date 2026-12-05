import { listFeatureFlags } from '~/entities/featureFlags';
import { addFlagSubscriber, type FlagSubscriber } from '~/entities/flagSubscribers';

/**
 * Starts telling `listener` the flags: the current ones at once, then after every change.
 * Returns the function that stops it (e.g. when the client disconnects).
 */
export const subscribeToFeatureFlags = (listener: FlagSubscriber): (() => void) => {
  const unsubscribe = addFlagSubscriber(listener);
  listener(listFeatureFlags());
  return unsubscribe;
};
