import type { FeatureFlags } from '~types/api';

export type FlagSubscriber = (flags: FeatureFlags) => void;

/** Who listens to flag changes right now (e.g. the open live streams). Get/set only. */
const subscriber = new Set<FlagSubscriber>();

/** Adds a subscriber; returns the function that removes it. */
export function addFlagSubscriber(listener: FlagSubscriber): () => void {
  subscriber.add(listener);
  return () => subscriber.delete(listener);
}

export function listFlagSubscribers(): FlagSubscriber[] {
  return [...subscriber];
}

/** Tests only: nobody listens. */
export function clearFlagSubscribers() {
  subscriber.clear();
}
