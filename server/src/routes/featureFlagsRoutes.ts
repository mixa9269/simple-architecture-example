import { Router } from 'express';
import { getFeatureFlags } from '~/tasks/getFeatureFlags';
import { setFeatureFlag } from '~/tasks/setFeatureFlag';
import { subscribeToFeatureFlags } from '~/tasks/subscribeToFeatureFlags';
import { openEventStream } from './openEventStream';
import { parseFlagValue } from './parseFlagValue';
import { sendResult } from './sendResult';

export const featureFlagsRoutes = Router();

// GET /api/feature-flags → FeatureFlagsAnswer
featureFlagsRoutes.get('/', (_req, res) => {
  sendResult(res, getFeatureFlags());
});

// GET /api/feature-flags/stream → SSE: `event: flags` with FeatureFlagsAnswer now and after every change
featureFlagsRoutes.get('/stream', (_req, res) => {
  let unsubscribe = () => {};
  const send = openEventStream(res, () => unsubscribe());
  unsubscribe = subscribeToFeatureFlags((flags) => send('flags', { flags }));
});

// GET /api/feature-flags/:name/set?value=true → FeatureFlagsAnswer (a GET, so it works from the address bar)
featureFlagsRoutes.get('/:name/set', (req, res) => {
  const value = parseFlagValue(req.query.value);
  sendResult(res, value.ok ? setFeatureFlag(req.params.name, value.data) : value);
});
