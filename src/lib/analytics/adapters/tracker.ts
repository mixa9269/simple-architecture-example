import type { AnalyticsEvent, AnalyticsEventName, AnalyticsEventProps } from '~types/analytics';
import { createEventQueue, type SendBatch } from '../core/createEventQueue';
import { createVisitId } from '../core/createVisitId';
import { onPageHide } from '../core/onPageHide';

/** The app's one queue of events: sent every few seconds, by 20, and when the page is hidden. */
const queue = createEventQueue<AnalyticsEvent>({ delayMs: 3000, batchSize: 20, maxItems: 200 });
const visitId = createVisitId();
let user: string | null = null;
let stopListening: (() => void) | undefined;

/** Records an action of the user; it is sent later in a batch. Never throws. */
export const track = <N extends AnalyticsEventName>(name: N, props: AnalyticsEventProps[N]) => {
  queue.push({ name, props, at: Date.now(), visitId, user } as AnalyticsEvent);
};

/** Who the next events belong to: the logged-in email, or null for a guest. */
export const setAnalyticsUser = (email: string | null) => {
  user = email;
};

/**
 * Starts sending through `send` (the app's API; the module itself knows no server).
 * Events tracked before are sent too. Returns the stop (tests).
 */
export const connectAnalytics = ({ send }: { send: SendBatch<AnalyticsEvent> }) => {
  stopListening?.();
  stopListening = onPageHide(queue.flush);
  queue.start(send);
  return () => {
    stopListening?.();
    stopListening = undefined;
    queue.reset();
    user = null;
  };
};
