/** Sends a batch; resolves to false when it didn't go through (the items are kept for the next try). */
export type SendBatch<T> = (items: T[]) => Promise<boolean>;

export interface EventQueueOptions {
  /** Flush this long after the first queued item. */
  delayMs: number;
  /** Flush at once when this many items are waiting. */
  batchSize: number;
  /** Keep at most this many items: the oldest are dropped (a server that is down for long). */
  maxItems: number;
}

export interface EventQueue<T> {
  /** Queues an item; nothing is sent until `start`. */
  push: (item: T) => void;
  /** Starts sending through `send`, with whatever was queued before. */
  start: (send: SendBatch<T>) => void;
  /** Sends what is waiting now (e.g. when the page is hidden). */
  flush: () => void;
  /** Stops the timer and forgets the sender and the items (tests). */
  reset: () => void;
}

/** A batching queue: few requests for many items, nothing lost while the receiver is down. */
export const createEventQueue = <T>(options: EventQueueOptions): EventQueue<T> => {
  let items: T[] = [];
  let send: SendBatch<T> | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let isSending = false;

  const schedule = () => {
    if (!send || timer !== undefined || items.length === 0) return;
    timer = setTimeout(flush, options.delayMs);
  };

  const flush = () => {
    clearTimeout(timer);
    timer = undefined;
    if (!send || isSending || items.length === 0) return;
    const batch = items.slice(0, options.batchSize);
    items = items.slice(batch.length);
    isSending = true;
    send(batch)
      .catch(() => false)
      .then((ok) => {
        isSending = false;
        if (!ok) items = [...batch, ...items].slice(-options.maxItems);
        // More waiting: a full batch goes at once, a failed one waits for the next tick.
        if (ok && items.length >= options.batchSize) flush();
        else schedule();
      });
  };

  return {
    push: (item) => {
      items = [...items, item].slice(-options.maxItems);
      if (send && items.length >= options.batchSize) flush();
      else schedule();
    },
    start: (nextSend) => {
      send = nextSend;
      schedule();
    },
    flush,
    reset: () => {
      clearTimeout(timer);
      timer = undefined;
      items = [];
      send = null;
      isSending = false;
    },
  };
};
