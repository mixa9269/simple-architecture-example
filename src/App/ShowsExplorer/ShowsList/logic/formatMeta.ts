/** "2014 · ★ 8.3": the year and the rating of a show, whichever are known. */
export function formatMeta(year: string | null, rating: number | null): string {
  const parts = [year, rating !== null ? `★ ${rating.toFixed(1)}` : null];
  return parts.filter(Boolean).join(' · ');
}
