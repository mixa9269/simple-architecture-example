import { Router } from 'express';
import { getBookingOptions } from '~/tasks/getBookingOptions';
import { parseShowId } from './parseShowsQuery';
import { sendResult } from './sendResult';

export const bookingRoutes = Router();

// GET /api/booking/:showId → BookingOptions (no user needed: anyone may look at the sessions)
bookingRoutes.get('/:showId', async (req, res) => {
  const id = parseShowId(req.params.showId);
  sendResult(res, id.ok ? await getBookingOptions(id.data) : id);
});
