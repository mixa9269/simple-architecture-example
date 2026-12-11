import { useSyncExternalStore } from 'react';
import type { FeatureFlagName } from '~types/api';
import { readFlag, subscribe } from '../core/flagsState';

/** Whether the flag is on; the component re-renders when the server switches it. */
export const useFeatureFlag = (name: FeatureFlagName): boolean =>
  useSyncExternalStore(subscribe, () => readFlag(name));
