import type { ServerMessage } from '~types/api';
import { api } from '~/api/api';
import { failure, success, type TaskResult } from '~/lib/taskResult';

interface Params {
  onMessage: (message: ServerMessage) => void;
}

/** Opens the server's live stream (one for the whole app); returns `stop`, which closes it. */
export const listenToServer = ({ onMessage }: Params): TaskResult<{ stop: () => void }> => {
  try {
    return success({ stop: api.serverEvents.listen(onMessage) });
  } catch (error) {
    return failure(error);
  }
};
