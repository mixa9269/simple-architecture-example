import type { FeatureFlagName, FeatureFlags } from '~types/api';

/** The flags last received from the server; every flag is off until the first event. */
let flags: Partial<FeatureFlags> = {};
const listeners = new Set<() => void>();

export const setFlags = (next: Partial<FeatureFlags>) => {
  flags = next;
  for (const listener of listeners) listener();
};

/** For useSyncExternalStore: call `listener` after every change; returns the unsubscribe. */
export const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** A primitive snapshot: re-renders only when this very flag changes. */
export const readFlag = (name: FeatureFlagName): boolean => flags[name] ?? false;
