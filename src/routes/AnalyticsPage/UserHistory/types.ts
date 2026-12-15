import type { AnalyticsEventName, AnalyticsEventProps } from '~types/analytics';

export interface Props {
  /** The user (or the anonymous group) from the URL. */
  userKey: string;
}

/** An event in words: what the user did, and the details if any. */
export interface EventText {
  title: string;
  details?: string;
  /** The bullet's color: what kind of action it was. */
  color: 'blue' | 'yellow' | 'teal' | 'gray' | 'red' | 'orange' | 'grape';
}

/** A text for every event the app tracks: a new event without its text is a type error. */
export type EventTexts = { [N in AnalyticsEventName]: (props: AnalyticsEventProps[N]) => EventText };

/** One visit (a page load) of the history, ready to render. */
export interface VisitView {
  id: string;
  title: string;
  items: Array<EventText & { id: string; time: string }>;
}
