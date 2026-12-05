import { api } from '~/api/api';
import { connectFeatureFlags } from '~/lib/featureFlags';
import { success, type TaskResult } from '~/lib/taskResult';

/**
 * Starts receiving the feature flags from our server (called once from main.tsx).
 * Until the first answer every flag is off, so the app starts with the default UI.
 * Returns `stop`, which closes the stream (tests, a future logout).
 */
export const startFeatureFlags = (): TaskResult<{ stop: () => void }> =>
  success({ stop: connectFeatureFlags(api.featureFlags.streamUrl) });
