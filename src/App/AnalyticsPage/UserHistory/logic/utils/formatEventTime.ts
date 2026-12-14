/** "14:05:12": the time of an action inside a visit. */
export const formatEventTime = (at: number): string =>
  new Date(at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
