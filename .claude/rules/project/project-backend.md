---
description: This project's backend under Simple Architecture — Express in server/, TVmaze as the external API with a 5-minute cache, login by email and the X-User-Email header, one SSE stream (feature flags), deploy to Render, supertest
paths:
  - "server/**"
  - "src/api/**"
  - "types/**"
---

# Backend of this project

The pattern is `sa-backend.md`; this file names this app's choices.

## Express

- `express` and `cors` are imported only by `app.ts` and `routes/` (ESLint `deps-server-tasks`, `deps-server-entities`).
- Entities are plain in-memory objects: no database, the data is gone after a restart.

## TVmaze

- The external API lives in `server/src/tvmaze/`: an API object over its own transport, plus the mapping of raw TVmaze objects to `~types/api`. Tasks never call the transport or `fetch` (ESLint `simple-architecture/server-tasks`, `deps-server-tasks`).
- A task helper caches TVmaze answers for 5 minutes.
- Data rules live here: genre filtering, pagination, clamping the page, dropping an unknown genre.

## Users and identity

- **Login by email**: normalized (trim + lowercase) and format-checked. No password, no sign-up: the first login creates the user.
- **Identity of a request**: the `X-User-Email` header. The client task passes the email to the API object, the transport sends the header, a route helper parses it.
- An unknown or missing user gets **401**. On the client a 401 ends the session as `expired` and asks to log in again.
- Favorites and tickets are keyed by the email. Logging out is the client forgetting the email; the data stays for the next login.

## Live updates: SSE

- One Server-Sent Events stream for everything, a heartbeat comment every 25 s (proxies close idle streams). On the client it is the API object's stream over `EventSource`, opened by a render-nothing component near the root.
- **Feature flags** are set from the browser's address bar, so it is a GET: `GET /api/feature-flags/:name/set?value=on`. Only known names (`not-found` otherwise); the change is published to every open client.

## Run and deploy

- `npm run dev` runs both sides; `npm run dev:server` only the server (tsx watch, port 3001). Vite proxies `/api` in dev.
- Production: the server on Render (`render.yaml`, `CORS_ORIGIN` = the GitHub Pages origin), the frontend on GitHub Pages. When the contract changes, both go out together.

## Tests

Vitest project `server` (node): tasks with a stubbed global `fetch` for TVmaze, routes through `supertest` on `createApp()`, in-memory entities reset with their `clearX()` helpers.
