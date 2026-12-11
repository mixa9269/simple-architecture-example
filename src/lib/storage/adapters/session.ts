import { readStored, removeStored, writeStored } from '../core/localStore';

/** Where the logged-in email is kept between page loads: a private detail of this module. */
const KEY = 'tvShowsExplorer.userEmail';

export const session = {
  read: () => readStored(KEY),
  save: (email: string) => writeStored(KEY, email),
  forget: () => removeStored(KEY),
};
