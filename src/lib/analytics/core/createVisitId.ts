/** A random id for one page load, e.g. "m4x2k1-8f3j2a". Unique enough to split a history into visits. */
export const createVisitId = (): string =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
