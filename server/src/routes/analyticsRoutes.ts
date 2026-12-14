import { Router } from 'express';
import { getAnalyticsHistory } from '~/tasks/getAnalyticsHistory';
import { listAnalyticsUsers } from '~/tasks/listAnalyticsUsers';
import { recordAnalyticsEvents } from '~/tasks/recordAnalyticsEvents';
import { parseAnalyticsBatch } from './parseAnalyticsBatch';
import { sendResult } from './sendResult';

export const analyticsRoutes = Router();

// POST /api/analytics/events { events } → AnalyticsBatchAnswer
analyticsRoutes.post('/events', (req, res) => {
  const events = parseAnalyticsBatch(req.body);
  sendResult(res, events.ok ? recordAnalyticsEvents(events.data) : events);
});

// GET /api/analytics/users → AnalyticsUsersAnswer
analyticsRoutes.get('/users', (_req, res) => {
  sendResult(res, listAnalyticsUsers());
});

// GET /api/analytics/users/:key/events → AnalyticsHistoryAnswer
analyticsRoutes.get('/users/:key/events', (req, res) => {
  sendResult(res, getAnalyticsHistory(req.params.key));
});
