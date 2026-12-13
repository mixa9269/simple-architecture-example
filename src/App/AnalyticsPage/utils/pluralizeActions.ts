/** "1 action", "12 actions", "no actions". */
export const pluralizeActions = (count: number): string => {
  if (count === 0) return 'no actions';
  return `${count} ${count === 1 ? 'action' : 'actions'}`;
};
