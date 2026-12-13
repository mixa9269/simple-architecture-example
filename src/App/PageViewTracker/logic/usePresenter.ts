import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import { track } from '~/lib/analytics';
import { isTrackedPage } from './utils/isTrackedPage';

/**
 * A page view on every route change (not on a query change: the search tracks its own actions).
 * It observes the navigation and loads nothing, so an effect on the path is the right tool here.
 * The last tracked path guards against a repeated effect (React's StrictMode runs it twice).
 */
export function usePresenter() {
  const { pathname } = useLocation();
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    if (pathname === lastPath.current) return;
    lastPath.current = pathname;
    if (isTrackedPage(pathname)) track('page_viewed', { path: pathname });
  }, [pathname]);
}
