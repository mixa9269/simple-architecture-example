# This project: TV Shows Explorer

A course project on Simple Architecture: search TV shows (TVmaze), favorites per user, login by email, feature flags pushed live from the server, our own product analytics, and cinema tickets for a show (mock cinemas, a multi-screen booking flow). The architecture rules are in `.claude/rules/sa/`; the files here say how **this** app applies them — its stack, its backend and its features. They name the stack and the decisions of this app; the code stays the map of its modules and functions. The `sa/` rules never point here.

## Stack

| Concern | Choice | Rule |
|---|---|---|
| UI library | Mantine (`@mantine/core`, `@mantine/hooks`, `@mantine/notifications`) | `project-frontend-stack.md` |
| Global store | Redux Toolkit (`src/entities/`) | `project-frontend-stack.md` |
| Local feature stores | zustand (`createStore` from `zustand/vanilla`) | `project-frontend-stack.md` |
| Router | `react-router` with `HashRouter` (GitHub Pages) | `project-frontend-stack.md` |
| Backend | Express in `server/`, TVmaze as the external API, in-memory entities, Render | `project-backend.md` |
| Analytics | own lib module + own server endpoints, an admin page | `project-analytics.md` |
| Tests | Vitest: projects `web` (jsdom, `src/`) and `server` (node, `server/`), supertest for routes | — |

## Where things live

The rules describe patterns; the code itself is the map. Read the folders instead of relying on a list here.

- `src/App/` — the shell (layout, the routes component, the account bar, render-nothing listeners); `src/routes/` — the pages, each the root of its component tree; `src/components/` — components reused across the app (`sa-root-folders.md`, `sa-component-tree.md`).
- `src/modules/` — domain areas: `tickets/` groups the booking flow, the tickets page and the Buy Ticket button (`sa-root-folders.md`).
- `src/api/` — the API object over `callApi`; `src/entities/` — the global store; `src/lib/` — integration modules (`core/` + `adapters/`) and small plumbing that is not a task.
- `server/src/` — routes → tasks → entities, plus `tvmaze/` for the external API (`project-backend.md`).
- `types/` — types both sides use: the API contract and `TaskResult` (named for what is inside, not "shared").
- `eslint/` — the enforced part of the rules.

## Project rules

| Rule | File |
|---|---|
| Mantine in Views and presenters only; Redux Toolkit for the global store, zustand for local ones; `HashRouter`; the `~/` and `~types/` alias config | `project-frontend-stack.md` |
| Express routes, the TVmaze API object and its cache, login by email and `X-User-Email`, the SSE stream, feature flags set by GET, deploy to Render | `project-backend.md` |
| Analytics: a lib module with a fire-and-forget `track(name, props)` and an injected sender; events typed in the contract; tasks track outcomes, presenters UI-only actions, one render-nothing component the page views | `project-analytics.md` |
