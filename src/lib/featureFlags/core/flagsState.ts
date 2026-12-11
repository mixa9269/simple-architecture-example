import type { FeatureFlagName, FeatureFlags } from '~types/api';

/** The flags last received from the server; every flag is off until the first message. */
let flags: Partial<FeatureFlags> = {};
const listeners = new Set<() => void>();

/** Replaces all flags (a task does it with what the server sent) and tells the listeners. */
export const setFeatureFlags = (next: Partial<FeatureFlags>) => {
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
