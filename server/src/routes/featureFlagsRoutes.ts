import { Router } from 'express';
import { getFeatureFlags } from '~/tasks/getFeatureFlags';
import { setFeatureFlag } from '~/tasks/setFeatureFlag';
import { parseFlagValue } from './parseFlagValue';
import { sendResult } from './sendResult';

export const featureFlagsRoutes = Router();

// GET /api/feature-flags → FeatureFlagsAnswer
featureFlagsRoutes.get('/', (_req, res) => {
  sendResult(res, getFeatureFlags());
});

// GET /api/feature-flags/:name/set?value=true → FeatureFlagsAnswer (a GET, so it works from the address bar);
// the clients get the change over the live stream (/api/events)
featureFlagsRoutes.get('/:name/set', (req, res) => {
  const value = parseFlagValue(req.query.value);
  sendResult(res, value.ok ? setFeatureFlag(req.params.name, value.data) : value);
});
