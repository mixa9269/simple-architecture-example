import type { BuyTicketRequest } from '~types/tickets';
import { badRequest, success, type ServerTaskResult } from '~/lib/taskResult';
import { parseShowId } from './parseShowsQuery';

const isShortString = (value: unknown, max: number): value is string =>
  typeof value === 'string' && value.length > 0 && value.length <= max;

/** The body of POST /api/tickets → a BuyTicketRequest; whether the session and seat exist is the task's rule. */
export const parseTicketRequest = (body: unknown): ServerTaskResult<BuyTicketRequest> => {
  const { showId, sessionId, seat } = (body ?? {}) as Record<string, unknown>;
  const id = parseShowId(String(showId));
  if (!id.ok) return id;
  if (!isShortString(sessionId, 60)) return badRequest('"sessionId" is required');
  if (!isShortString(seat, 4)) return badRequest('"seat" is required');
  return success({ showId: id.data, sessionId, seat });
};
