const PAGES: Record<string, string> = {
  '/': 'the search page',
  '/login': 'the login page',
};

/** A path in words: "/" → "the search page"; an unknown one stays a path. */
export const describePage = (path: string): string => PAGES[path] ?? `the page ${path}`;
