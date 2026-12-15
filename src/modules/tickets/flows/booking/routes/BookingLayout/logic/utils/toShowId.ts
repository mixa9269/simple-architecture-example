/** The show id from the address ("42" → 42), or null when it is not a positive whole number. */
export const toShowId = (value: string | undefined): number | null =>
  value && /^[1-9]\d*$/.test(value) ? Number(value) : null;
