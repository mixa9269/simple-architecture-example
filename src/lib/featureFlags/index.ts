// Feature flags from our server, live (see .claude/rules/sa-lib.md).
// Start once with connectFeatureFlags(url); read with useFeatureFlag(name) / getFeatureFlag(name).
export { connectFeatureFlags } from './adapters/connectFeatureFlags';
export { getFeatureFlag } from './adapters/getFeatureFlag';
export { useFeatureFlag } from './adapters/useFeatureFlag';
