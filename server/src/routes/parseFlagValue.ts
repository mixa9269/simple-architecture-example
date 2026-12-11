import { badRequest, success, type ServerTaskResult } from '~/lib/taskResult';

const ON = ['true', 'on', '1'];
const OFF = ['false', 'off', '0'];

/** `?value=` of a flag → on/off; easy to type in the address bar (true/false, on/off, 1/0). */
export const parseFlagValue = (value: unknown): ServerTaskResult<boolean> => {
  const text = typeof value === 'string' ? value.trim().toLowerCase() : '';
  if (ON.includes(text)) return success(true);
  if (OFF.includes(text)) return success(false);
  return badRequest('Query parameter "value" must be true/false, on/off or 1/0');
};
