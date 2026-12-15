// Analytics contract between the frontend (src/) and the backend (server/). Types only.

/**
 * Every event the app tracks: its name → its props.
 * A new event = a new line here; TypeScript then asks for its text on the analytics page.
 */
export interface AnalyticsEventProps {
  // Visits
  page_viewed: { path: string };
  // Search
  search_submitted: { query: string };
  search_cleared: Record<string, never>;
  search_restored: { query: string; genre: string | null; page: number };
  search_completed: { query: string; genre: string | null; page: number; total: number; shown: number };
  search_failed: { query: string; error: string };
  search_retried: { query: string };
  genre_selected: { query: string; genre: string | null };
  page_changed: { query: string; page: number };
  // Shows and favorites
  show_opened: { showId: number; showName: string; from: 'cards' | 'rows' | 'favorites' };
  favorite_added: { showId: number; showName: string };
  favorite_removed: { showId: number; showName: string };
  favorite_failed: { showId: number; showName: string; error: string };
  favorite_login_required: { showId: number; showName: string };
  favorites_opened: { count: number };
  // Tickets
  ticket_booking_started: { showId: number; showName: string };
  ticket_login_required: { showId: number; showName: string };
  cinema_selected: { showId: number; cinema: string };
  session_selected: { showId: number; date: string; time: string };
  seat_selected: { showId: number; seat: string };
  ticket_purchased: { showId: number; showName: string; cinema: string; date: string; time: string; seat: string };
  ticket_purchase_failed: { showId: number; error: string };
  tickets_opened: { count: number };
  // Account
  login_succeeded: Record<string, never>;
  login_failed: { error: string };
  login_skipped: Record<string, never>;
  logged_out: { reason: 'user' | 'expired' };
}

export type AnalyticsEventName = keyof AnalyticsEventProps;

/** One tracked action. */
export interface AnalyticsEvent<N extends AnalyticsEventName = AnalyticsEventName> {
  name: N;
  props: AnalyticsEventProps[N];
  /** When it happened, ms since epoch (the client's clock). */
  at: number;
  /** One id per page load: splits a history into visits. */
  visitId: string;
  /** The logged-in email; null for a guest. */
  user: string | null;
}

/** POST /api/analytics/events */
export interface AnalyticsBatch {
  events: AnalyticsEvent[];
}

/** Answer of POST /api/analytics/events */
export interface AnalyticsBatchAnswer {
  received: number;
}

/** A user with collected events, or the group of everything done without logging in. */
export interface AnalyticsUser {
  /** Opaque id for GET /api/analytics/users/:key/events (the email, or the anonymous group's key). */
  key: string;
  /** null = the anonymous group. */
  email: string | null;
  eventCount: number;
  /** The last event, ms since epoch; null when the group is empty. */
  lastAt: number | null;
}

/** GET /api/analytics/users — the anonymous group first, then the users by their last activity. */
export interface AnalyticsUsersAnswer {
  users: AnalyticsUser[];
}

/** GET /api/analytics/users/:key/events — oldest first. */
export interface AnalyticsHistoryAnswer {
  user: AnalyticsUser;
  events: AnalyticsEvent[];
}
