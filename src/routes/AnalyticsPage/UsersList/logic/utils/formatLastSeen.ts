const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

/** How long ago the last action was: "just now", "5 min ago", "3 h ago", then the date. */
export const formatLastSeen = (at: number, now: number): string => {
  const ago = now - at;
  if (ago < MINUTE) return 'just now';
  if (ago < HOUR) return `${Math.floor(ago / MINUTE)} min ago`;
  if (ago < 24 * HOUR) return `${Math.floor(ago / HOUR)} h ago`;
  return new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
};
