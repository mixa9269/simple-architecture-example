// Feature flags: the flags the server sent last, and access to them (see .claude/rules/sa/sa-lib.md).
// A task sets them with setFeatureFlags(flags); read with useFeatureFlag(name) / getFeatureFlag(name).
export { setFeatureFlags } from './core/flagsState';
export { getFeatureFlag } from './adapters/getFeatureFlag';
export { useFeatureFlag } from './adapters/useFeatureFlag';
