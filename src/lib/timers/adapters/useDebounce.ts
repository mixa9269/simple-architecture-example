import { useEffect, useState } from 'react';
import { createDebounce, type Debounce } from '../core/createDebounce';

/**
 * One debounce for the component's lifetime, cancelled on unmount.
 * `fn` and `ms` are taken from the first render: pass a stable function, e.g. a task.
 */
export function useDebounce(fn: () => void, ms: number): Debounce {
  const [debounce] = useState(() => createDebounce(fn, ms));

  useEffect(() => () => debounce.cancel(), [debounce]);

  return debounce;
}
