/** The toast shown when favorites could not be updated. */
export function getErrorToast(message: string) {
  return { color: 'red', title: 'Could not update favorites', message };
}
