import type { FeatureFlagsAnswer } from '~types/api';
import { listFeatureFlags } from '~/entities/featureFlags';
import { failure, success, type ServerTaskResult } from '~/lib/taskResult';

/** The value of every feature flag. */
export const getFeatureFlags = (): ServerTaskResult<FeatureFlagsAnswer> => {
  try {
    return success({ flags: listFeatureFlags() });
  } catch (error) {
    return failure(error);
  }
};
