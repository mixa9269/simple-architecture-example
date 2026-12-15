// The search's one request in flight: a runtime handle owned by the search tasks (not data).
// A new request aborts the previous one, so a late answer never overwrites a newer search.

let current: AbortController | null = null;

export const replaceRequest = (): AbortController => {
  current?.abort();
  current = new AbortController();
  return current;
};

export const cancelRequest = () => {
  current?.abort();
  current = null;
};
