export interface Debounce {
  /** Runs the function after `ms` of quiet: every new call starts the wait over. */
  run: () => void;
  /** Drops a pending run. */
  cancel: () => void;
}

/** Waits for a pause before running `fn` (e.g. a search after the user stops typing). */
export const createDebounce = (fn: () => void, ms: number): Debounce => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const cancel = () => clearTimeout(timer);
  return {
    run: () => {
      cancel();
      timer = setTimeout(fn, ms);
    },
    cancel,
  };
};
