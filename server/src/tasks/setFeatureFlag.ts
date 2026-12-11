import type { FeatureFlagsAnswer } from '~types/api';
import { hasFeatureFlag, listFeatureFlags, setFeatureFlag as saveFlag } from '~/entities/featureFlags';
import { failure, notFound, success, type ServerTaskResult } from '~/lib/taskResult';
import { publishServerMessage } from './publishServerMessage';

/**
 * Turns a feature flag on or off for everybody and sends the new flags to every open live stream,
 * so the clients switch without a reload. Only the flags the server knows can be set.
 */
export const setFeatureFlag = (name: string, value: boolean): ServerTaskResult<FeatureFlagsAnswer> => {
  try {
    if (!hasFeatureFlag(name)) return notFound(`Unknown feature flag "${name}"`);
    saveFlag(name, value);
    const flags = listFeatureFlags();
    publishServerMessage({ type: 'feature-flags', flags });
    return success({ flags });
  } catch (error) {
    return failure(error);
  }
};
