import type { FeatureFlagName } from '~types/api';
import { readFlag } from '../core/flagsState';

/** Whether the flag is on right now: a one-off read, e.g. in a click handler (no re-render). */
export const getFeatureFlag = (name: FeatureFlagName): boolean => readFlag(name);
