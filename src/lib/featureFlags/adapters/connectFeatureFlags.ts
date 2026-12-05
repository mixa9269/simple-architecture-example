import type { FeatureFlagsAnswer } from '~types/api';
import { openEventStream } from '../core/openEventStream';
import { setFlags } from './flagsState';

/**
 * Starts receiving the feature flags from the server's stream (`event: flags`), now and after
 * every change. Call once at startup; returns the function that stops it.
 */
export const connectFeatureFlags = (streamUrl: string): (() => void) =>
  openEventStream(streamUrl, {
    flags: (data) => setFlags((data as FeatureFlagsAnswer).flags ?? {}),
  });
