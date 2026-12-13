import { usePresenter } from './logic/usePresenter';

/** Tracks every page the user opens; renders nothing, so the layout never re-renders for it. */
export function PageViewTracker() {
  usePresenter();
  return null;
}
