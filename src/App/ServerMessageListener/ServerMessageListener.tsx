import { usePresenter } from './logic/usePresenter';

/** Listens to the server's live messages while the app is open; renders nothing. */
export function ServerMessageListener() {
  usePresenter();
  return null;
}
