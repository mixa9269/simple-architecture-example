import { favoritesReceived } from '~/entities/favorites/favoritesSlice';
import { sessionEnded } from '~/entities/session/sessionSlice';
import { store } from '~/entities/store';
import { setAnalyticsUser, track } from '~/lib/analytics';
import { success, type TaskResult } from '~/lib/taskResult';
import { storage } from '~/lib/storage';

/**
 * Logs the user out on this device: forgets the email and drops their favorites from the store.
 * The favorites stay on the server — logging in with the same email brings them back.
 * Also used when the server no longer knows the user (401): `reason: 'expired'`.
 * The logout is still tracked as the user's action; the next ones are a guest's.
 */
export const logOut = ({ reason }: { reason: 'user' | 'expired' }): TaskResult<null> => {
  track('logged_out', { reason });
  setAnalyticsUser(null);
  storage.session.forget();
  store.dispatch(sessionEnded());
  store.dispatch(favoritesReceived([]));
  return success(null);
};
