# simple-architecture-example

Homework projects for the **Simple Architecture** online bootcamp (React).

## TV Shows Explorer

Search TV shows from the public [TVmaze API](https://www.tvmaze.com/api) through our own backend.

Homework #1 (frontend):

- debounced search with cancellation of outdated requests (hand-written, no `useQuery`)
- found shows stay on screen while the next query, genre or page loads; skeletons only when there is nothing to show
- loading skeletons, error state with retry, empty state
- search state in the URL (`?q=…&genre=…&page=…`): you can share it and it survives a reload
- pagination (3 shows per page) and genre filter chips with reset ("All")

Homework #2 (fullstack):

- an **Express backend** (`server/`) talks to TVmaze and does the genre filtering and the pagination
- a **5-minute cache** (`const cache = {}`): the same TVmaze request within 5 minutes is answered from memory
- **favorites**: a star on each show, a toast on add/remove, a header button with the count that opens the list. All favorites logic is on the server (`const favorite = {}`), the Redux store only mirrors it
- the project follows lecture 2: **Tasks** (business logic), **Entities** (store), `logic/` folders
- the search state lives in the ShowsExplorer presenter: one task returns the page, the children get it as props (the store holds only the favorites)
- in the favorites list an unstarred show stays (with an empty star) until the list is reopened, so a misclick can be undone
- when the free Render backend is waking up (an answer takes longer than 3 s), the search says so instead of looking frozen

Homework #3 (authentication & personal favorites):

- a **login page** (`#/login`) with one field, email — no password, no sign-up; the backend checks and normalizes the email (`POST /api/login`)
- the header shows the logged-in **email** and a **Log out** button; the session survives a reload (the email is saved on the device)
- **personal favorites**: kept on the server per user (`favorite[email][showId]`, plain objects in memory); logging out and back in with the same email brings them back
- stars react **instantly** (optimistic UI): the store changes before the server answers, the answer replaces it, a failure rolls the star back
- a **guest** can search and browse; a star shows a toast and leads to the login page, and after login the user comes back to the same search
- routing with `react-router` (`HashRouter`, so a reload works on GitHub Pages); navigation lives in presenters
- after the review: the search lives in a **local zustand store** of ShowsExplorer, so every child (field, genres, pagination, list) reads it and calls its own task instead of getting props; the device storage is `src/storage/` (`storage.session.read()`, private keys); the client/server types are in `types/`

Homework #4 (feature flags & the `lib/` abstraction):

- **feature flags on the server**: any number of flags (`showCardRows` for now), kept in memory; change one right from the browser: `GET /api/feature-flags/showCardRows/set?value=on` (`off` to turn it back)
- **live update without a reload**: the server pushes every change over **Server-Sent Events**, so the cards of every open tab switch at once. After the review it is one stream for everything the server pushes (`/api/events`, messages with a `type`): `src/api/` owns the connection, the `ServerMessageListener` component (renders nothing) listens while the app is open, and a task sorts the messages by `type` (flags → `lib/featureFlags`)
- **a new card design** behind `showCardRows`: wide rows with the poster on the left and the details on the right
- **`lib/` modules** (core + adapters, entry via `index.ts`): `lib/featureFlags` (the flags received last + `useFeatureFlag` over `useSyncExternalStore`), `lib/storage` (the device storage, moved from `src/storage/`), `lib/timers` (the search debounce as `useDebounce`)

Homework #5 (analytics & utils):

- **an analytics module of our own** (`lib/analytics`): `track(name, props)` from presenters and tasks; events are typed in [`types/analytics.ts`](types/analytics.ts), batched (every 3 s, by 20, and when the tab is hidden, with `keepalive`) and sent again after a failure
- **what is tracked**: page views, searches (the debounced input, results with counts, "nothing found", failures, retries, a search opened from the URL: a link, a reload, a return after login), genre and page changes, a show opened on TVmaze (cards, rows or favorites), favorites added/removed/failed, a guest's star click, opening the favorites, login/skip/logout and an expired session. Tasks track the outcomes of use cases, presenters the UI-only actions
- **the admin page** `#/admin/analytics` (no link in the UI): the users with collected events, the **Anonymous** group first; a click opens the user's history (`#/admin/analytics/<email>`) — a timeline split by visit, in words ("Searched for “house”", "42 shows found", "Tried to add “Fargo” to favorites as a guest"). The admin pages are not tracked themselves
- **utils** (lecture 5): pure helpers live in `logic/utils/`, one function per file; a helper shared by a subtree in its `utils/`; ESLint keeps React, the store and the API out of them

Homework #6 (cinema tickets & root folders):

- **Buy ticket** on every show card and row, behind the feature flag `ticketBooking` (off by default): `GET /api/feature-flags/ticketBooking/set?value=on` shows the buttons live, and a **My tickets** button in the header
- **a flow of screens** `#/book/<showId>/…`: cinema → time → seat (a hall map, taken seats disabled) → summary → **Buy**, then the user's tickets. A Mantine stepper shows the steps and goes back to a passed one; a guest logs in first and comes back into the flow; a step opened without the earlier choices (a reload, a typed address) starts again from the first one
- **my tickets** `#/tickets`: the user's upcoming shows, earliest first. Kept on the server per user, so they are back after logging in again; a bought seat becomes taken for everyone
- **mock data on the server**: three cinemas with their halls, four sessions a day for the next 3 days (past ones are not on sale), a few seats already sold; no payment. The server checks the session, the seat and that it is free
- **a domain module** `src/modules/tickets/` (lesson 6): `components/BuyTicketButton` (used by the search page), `flows/booking/` (its `routes/` — a frame plus the four steps, listed by the app's routes component —, `tasks/`, a local zustand `entities/` store with the choices), `routes/MyTickets`, and `utils/` shared by them
- **analytics**: the flow tracks the start (or a guest sent to log in), every choice, the purchase or its failure and the opened tickets; the admin page tells them in words

Stack: Vite, React, TypeScript, [Mantine](https://mantine.dev) (+ notifications), Redux Toolkit, zustand, React Router, CSS Modules, Express, Vitest.

## API

| Method | Path | Answer |
|---|---|---|
| GET | `/api/shows?q=&genre=&page=` | `ShowsPage`: one page of results, applied genre/page, all genres, counts |
| POST | `/api/login` `{ email }` | `{ user: { email } }` (normalized); 400 for an invalid email |
| GET | `/api/favorites` | `{ shows }` of the user, newest first |
| POST | `/api/favorites/:id/toggle` | `{ show, isFavorite, favorites }` |
| GET | `/api/booking/:showId` | `BookingOptions`: the show, the cinemas with their halls and the sessions on sale (taken seats included) |
| GET | `/api/tickets` | `{ tickets }`: the user's upcoming tickets, earliest first |
| POST | `/api/tickets` `{ showId, sessionId, seat }` | `{ ticket }`; 400 for a session not on sale, an unknown or a taken seat |
| GET | `/api/feature-flags` | `{ flags }`: every flag with its value |
| GET | `/api/feature-flags/:name/set?value=on\|off` | `{ flags }` after the change; 404 for an unknown flag, 400 for a bad value |
| GET | `/api/events` | Server-Sent Events: `ServerMessage`s (`{ type: 'feature-flags', flags }`) at once and after every change |
| POST | `/api/analytics/events` `{ events }` | `{ received }`; 400 for an empty batch (max 50) or a malformed event |
| GET | `/api/analytics/users` | `{ users }`: the anonymous group first, then by last activity |
| GET | `/api/analytics/users/:key/events` | `{ user, events }` oldest first; 404 for a user without events |
| GET | `/api/health` | `{ ok: true }` |

Favorites and tickets requests identify the user by the `X-User-Email` header; an email that has not logged in gets **401**. The contract types are in [`types/api.ts`](types/api.ts), [`types/tickets.ts`](types/tickets.ts) and [`types/analytics.ts`](types/analytics.ts). The data lives in the server's memory: a restart clears the cache, the users, the favorites, the tickets (the app then asks to log in again) and the analytics (the newest 500 events per user are kept) and resets the feature flags to their defaults.

## Run

```bash
npm i
npm run dev        # web on http://localhost:5173 + API on http://localhost:3001 (Vite proxies /api)
npm run lint       # ESLint incl. Simple Architecture rules
npm run typecheck  # frontend + backend + the types/ both use
npm test           # Vitest: projects "web" (jsdom) and "server" (node)
npm run build
```

`npm run dev:web` / `npm run dev:server` start one side only. The server logs every real TVmaze call (`TVmaze GET …`), so cache hits show up as missing log lines.

## Deploy

- **Frontend**: GitHub Pages (`.github/workflows/deploy.yml`). The production build takes the backend URL from [`.env.production`](.env.production) (`VITE_API_URL`). `npm run dev` and the tests don't read that file, so they keep using the local server.
- **Backend**: Render, from [`render.yaml`](render.yaml) (`npm ci`, `npm run start:server`, `CORS_ORIGIN` = the Pages origin): https://simple-architecture-shows-api.onrender.com

If the Render URL changes, update `.env.production`. On the free plan the service sleeps when idle: the first request takes up to ~50 s, and a restart clears the cache and the favorites.

## AI rules

Rules for Claude Code live in [`.claude/rules`](.claude/rules), in two parts:

- [`sa/`](.claude/rules/sa): Simple Architecture itself. It is portable, with no names from this app, and can be copied to the next project as is.
- [`project/`](.claude/rules/project): how this app applies it: the stack (Mantine, Redux Toolkit, zustand, `HashRouter`), the backend (Express, TVmaze, login by email, SSE, Render) and the analytics.

In short:

- VIPER mapping: View = component, Presenter = `logic/usePresenter`, Interactor = **Tasks**, Entity = Redux store, Router stays in the presenter
- View layer = JSX + `usePresenter(props)` only; a component without logic is plain JSX
- All JS logic of a component lives in its `logic/` folder; business logic in `logic/tasks/`, reusable tasks in `src/tasks/`
- Servers are called through an API object: `api.shows.search()`, `api.favorites.toggle(id)` (`tvmaze.shows.get(id)` on the server)
- A task is a verb-named arrow function: `try { await api.x.y() } catch (error) { console.error }`, returning `{ ok, data }` / `{ ok: false, error }`; no React, no Mantine; writes the store via `store.dispatch`. The presenter branches on `result.ok`; toasts and navigation stay in the presenter
- Direction of dependencies: View → Presenter → Tasks → Store, code that changes often depends on code that changes rarely, no import cycles; layers talk through contracts (the presenter designs what it wants from a task, the View what it wants from its presenter)
- Routing: pages are route components, navigation and URL state only in presenters, tasks never navigate
- Stores are get/set only: the global Redux store for app-wide data (the session and the favorites); a local zustand store when a feature's children can't keep their logic because it depends on shared state (the search); the device storage through `storage.*`, used only by tasks
- Backend: thin Express routes → tasks (no `express` imports) → in-memory entities. Data rules live on the server, presentation on the client
- No `setState` during render; requests are objects in state, cancelled with `AbortController`
- `types.ts` with `Props` next to each component; imports by tree branch: relative inside a branch, `~/` only for shared code, never into a sibling branch
- Max 120 lines per file; tree-shaped component folders; `components/` folders hold reusable components only
- Root folders (lesson 6): `src/App` is the entry (layout, the routes component), `src/routes` holds every page, `src/components` reusable components; `features/`, `flows/` and `modules/` come when the project grows. A page is imported only by the routes component, a feature only through its `index`

ESLint enforcement ([`eslint/simple-architecture.js`](eslint/simple-architecture.js)): file size, hooks in Views, whole props, import paths by tree branch ([`eslint/importPathsRule.js`](eslint/importPathsRule.js)), the presenter in `logic/`, no React/Mantine/`fetch`/transport in tasks, arrow functions in tasks and API objects, no Express in server tasks/entities; per-layer import boundaries and `import-x/no-cycle` ([`eslint/simple-architecture-dependencies.js`](eslint/simple-architecture-dependencies.js)).

Course materials are kept locally in `course-materials/` (git-ignored).
