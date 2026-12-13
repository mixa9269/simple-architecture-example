/** The admin pages are not tracked: looking at the analytics must not change it. */
export const isTrackedPage = (pathname: string): boolean =>
  pathname !== '/admin' && !pathname.startsWith('/admin/');
