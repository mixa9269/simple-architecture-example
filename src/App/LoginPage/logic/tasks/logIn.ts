import type { User } from '~types/api';
import { api } from '~/api/api';
import { sessionStarted } from '~/entities/session/sessionSlice';
import { store } from '~/entities/store';
import { failure, success, type TaskResult } from '~/lib/taskResult';
import { storage } from '~/storage/storage';

/**
 * Logs the user in with just an email; the server checks it and returns it normalized.
 * The session survives a reload (the email is saved on this device).
 */
export const logIn = async (email: string): Promise<TaskResult<User>> => {
  try {
    const { user } = await api.auth.login(email);
    storage.session.save(user.email);
    store.dispatch(sessionStarted(user));
    return success(user);
  } catch (error) {
    return failure(error);
  }
};
