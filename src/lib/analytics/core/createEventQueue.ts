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

  const keepNewest = (list: T[]) => list.slice(-options.maxItems);
  const isFull = () => items.length >= options.batchSize;
  const canSend = () => send !== null && !isSending && items.length > 0;

  const cancelTimer = () => {
    clearTimeout(timer);
    timer = undefined;
  };

  const schedule = () => {
    if (!send || timer !== undefined || items.length === 0) return;
    timer = setTimeout(flush, options.delayMs);
  };

  const takeBatch = () => {
    const batch = items.slice(0, options.batchSize);
    items = items.slice(batch.length);
    return batch;
  };

  const putBack = (batch: T[]) => {
    items = keepNewest([...batch, ...items]);
  };

  /** A rejected send is a failed one: the batch comes back to the queue. */
  const trySend = async (batch: T[]) => {
    try {
      return send ? await send(batch) : false;
    } catch {
      return false;
    }
  };

  /** A full batch goes at once, otherwise it waits for the timer. */
  const sendOrWait = () => {
    if (isFull()) void flush();
    else schedule();
  };

  const flush = async () => {
    cancelTimer();
    if (!canSend()) return;
    const batch = takeBatch();
    isSending = true;
    const ok = await trySend(batch);
    isSending = false;
    if (ok) {
      sendOrWait();
    } else {
      putBack(batch);
      schedule(); // after a failure, wait for the next tick even if the queue is full
    }
  };

  return {
    push: (item) => {
      items = keepNewest([...items, item]);
      sendOrWait();
    },
    start: (nextSend) => {
      send = nextSend;
      schedule();
    },
    flush,
    reset: () => {
      cancelTimer();
      items = [];
      send = null;
      isSending = false;
    },
  };
};
