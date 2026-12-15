const PAGES: Record<string, string> = {
  '/': 'the search page',
  '/login': 'the login page',
  '/tickets': 'the tickets page',
};

const BOOKING = /^\/book\/\d+(?:\/(cinema|session|seat|summary))?$/;

/** A path in words: "/" → "the search page"; an unknown one stays a path. */
export const describePage = (path: string): string => {
  const booking = BOOKING.exec(path);
  if (booking) return booking[1] ? `the booking step "${booking[1]}"` : 'the booking flow';
  return PAGES[path] ?? `the page ${path}`;
};
