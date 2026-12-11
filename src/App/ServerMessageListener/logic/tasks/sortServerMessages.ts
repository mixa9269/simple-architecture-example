import type { ServerMessage } from '~types/api';
import { setFeatureFlags } from '~/lib/featureFlags';

/**
 * Sends a server message to the part of the app it is for, by its `type`.
 * A new kind of message = a new `case`; types this client doesn't know yet are skipped.
 */
export const sortServerMessages = (message: ServerMessage) => {
  switch (message.type) {
    case 'feature-flags':
      setFeatureFlags(message.flags);
      break;
    default:
      break;
  }
};
