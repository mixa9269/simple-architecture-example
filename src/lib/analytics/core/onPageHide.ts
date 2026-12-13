/**
 * Calls `callback` when the page is hidden or closed — the last moment to send what is waiting.
 * Returns the unsubscribe.
 */
export const onPageHide = (callback: () => void) => {
  const onVisibilityChange = () => {
    if (document.visibilityState === 'hidden') callback();
  };
  document.addEventListener('visibilitychange', onVisibilityChange);
  window.addEventListener('pagehide', callback);
  return () => {
    document.removeEventListener('visibilitychange', onVisibilityChange);
    window.removeEventListener('pagehide', callback);
  };
};
