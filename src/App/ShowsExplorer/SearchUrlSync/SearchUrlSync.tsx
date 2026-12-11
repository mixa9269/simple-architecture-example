import { usePresenter } from './logic/usePresenter';

/**
 * Opens the search from the URL, forgets it on unmount and keeps the URL in sync; renders nothing.
 * A component of its own, so its store and URL subscriptions don't re-render the whole screen.
 */
export function SearchUrlSync() {
  usePresenter();
  return null;
}
