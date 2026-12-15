import type { FeatureFlagName, FeatureFlags } from '~types/api';

/** The defaults: every flag the server knows, off until someone turns it on. */
const DEFAULTS: FeatureFlags = { showCardRows: false, ticketBooking: false };

/** In-memory feature flags, shared by every user. Get/set only; rules live in tasks. */
const featureFlag: FeatureFlags = { ...DEFAULTS };

export function listFeatureFlags(): FeatureFlags {
  return { ...featureFlag };
}

export function hasFeatureFlag(name: string): name is FeatureFlagName {
  return Object.hasOwn(featureFlag, name);
}

export function setFeatureFlag(name: FeatureFlagName, value: boolean) {
  featureFlag[name] = value;
}

/** Tests only: back to the defaults. */
export function resetFeatureFlags() {
  Object.assign(featureFlag, DEFAULTS);
}
