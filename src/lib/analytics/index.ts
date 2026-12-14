// Analytics (see .claude/rules/project/project-analytics.md): `track(name, props)` from presenters and tasks;
// the session tasks set the user; a task connects the sender once at start-up.
export { connectAnalytics, setAnalyticsUser, track } from './adapters/tracker';
export type { SendBatch } from './core/createEventQueue';
