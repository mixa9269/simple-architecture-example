import type { FeatureFlagsAnswer } from '~types/api';
import { hasFeatureFlag, listFeatureFlags, setFeatureFlag as saveFlag } from '~/entities/featureFlags';
import { listFlagSubscribers } from '~/entities/flagSubscribers';
import { failure, notFound, success, type ServerTaskResult } from '~/lib/taskResult';

/**
 * Turns a feature flag on or off for everybody and tells every subscriber (the open live streams),
 * so the clients switch without a reload. Only the flags the server knows can be set.
 */
export const setFeatureFlag = (name: string, value: boolean): ServerTaskResult<FeatureFlagsAnswer> => {
  try {
    if (!hasFeatureFlag(name)) return notFound(`Unknown feature flag "${name}"`);
    saveFlag(name, value);
    const flags = listFeatureFlags();
    for (const notify of listFlagSubscribers()) notify(flags);
    return success({ flags });
  } catch (error) {
    return failure(error);
  }
};
