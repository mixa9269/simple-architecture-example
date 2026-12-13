---
description: Simple Architecture on the backend (server/) — thin routes, tasks with the business logic, plain entities, external APIs behind API objects, users and identity, live updates, and what lives on the frontend vs the backend
paths:
  - "server/**"
  - "types/**"
---

# Backend: `server/`

The same layers as on the frontend, without the View. The routes take the presenter's role: a bridge between the transport (HTTP) and the tasks.

```
server/
  tsconfig.json      # ~/ = server/src/, ~types/ = types/
  src/
    index.ts, app.ts # start the server; the HTTP framework, middleware, routes, 404
    routes/          # HTTP only: parse input → call a task → sendResult
    tasks/           # business logic: verb-named arrow functions (see sa-tasks-layer.md)
    lib/             # result builders and other plumbing (not tasks)
    entities/        # the data + the functions that read and write it
    <externalApi>/   # an external API: API object + transport + mapping to our types
types/
  api.ts             # the API contract (types only), imported by both sides
```

## Layers

- **Routes** are thin: parse → task → `sendResult`. `parseX` helpers return a result too (`badRequest(message)` = kind `bad-request`).

  ```ts
  productsRoutes.get('/', async (req, res) => {
    const query = parseProductsQuery(req.query);
    sendResult(res, query.ok ? await searchProducts(query.data) : query);
  });
  ```

  `sendResult` sends `data` as JSON, or maps the error kind to a status: `bad-request` 400, `unauthorized` 401, `not-found` 404, `unavailable` 502, `unexpected` 500. A JSON fallback error handler in `app.ts` catches only bugs.
- **Tasks** hold the business rules: caching to save calls to an external API, filtering, pagination, what may be added or removed. They follow `sa-tasks-layer.md`: arrow functions, `try { await externalApi.items.get(id) } catch (error) { return failure(error) }`, and they return `{ ok, data }` / `{ ok: false, error: TaskError }`. `failure` logs and names the **kind** of failure, not an HTTP status. **They never import the HTTP framework**. They don't know they are behind HTTP (ESLint `simple-architecture/server-tasks`).
- **The cache** is a business rule, so it is an inner helper task, not part of the API object: `loadCached('item:' + id, () => externalApi.items.get(id))`.
- **Entities** are module-level objects (e.g. `const cache = {}`) or a database behind small **get/set** functions — no rules inside: ordering, filtering and checks are tasks (e.g. an inner helper `listNewestFirst(user)` sorts the entries the entity returns). Tests-only `clearX()` functions reset in-memory entities.
- **External APIs** go through an API object (see `sa-api-layer.md`) over its own transport. Raw API objects are mapped to our types before they leave `tasks/`.
- Time-based rules take `Date.now()` in the task and store timestamps in the entity, so tests can use fake timers.

## Users and identity

- **Login** is a task: normalize the input, check it (`badRequest`), find or register the user in an entity.
- **Identity of a request** comes from the transport (a header, a token); parsing it is HTTP, so it is a route helper (`parseUser(req)` → the user id or `null`).
- **"Is this user logged in?"** is a business rule, so it is a task: an inner helper `requireUser(id)` returns `unauthorized(…)` for a missing or unknown user; routes map the kind `unauthorized` to **401**.
- **User data is keyed by the user** in the entity (`cart[userId][productId]`), and every task works on `requireUser`'s user only.

## Live updates

When a change must reach every open client at once, the server pushes it (Server-Sent Events, a socket): **one stream for everything**, whose messages are a typed union in `~types/` with a `type` (the client sorts them). Not a stream per feature. Same layers:

- **Entity** — the subscribers, as plain callbacks without HTTP-framework types: `const subscriber = new Set<(message) => void>()`.
- **Tasks** — a task that changes shared state publishes a message to every subscriber (an inner helper does the loop); the subscribe task sends the current state at once and returns the unsubscribe.
- **Route** — HTTP only: a helper writes the stream's headers and heartbeats and returns `send(message)`; the route subscribes with `send` and unsubscribes when the connection closes.

The client side is the API object's stream (see `sa-api-layer.md`).

## Dependency direction

`index.ts → app.ts → routes/ → tasks/ → entities/ · <externalApi>/ · lib/` — never backwards (see `sa-dependencies.md`):

- `tasks/` don't import `routes/`, the HTTP framework or an external API's transport (ESLint `deps-server-tasks`).
- `entities/` and the external API folders don't import `tasks/` or `routes/` (`deps-server-entities`).
- `lib/` doesn't import `tasks/`, `routes/` or `entities/` (`deps-server-lib`).
- No import cycles (`import-x/no-cycle`).

Routes ↔ tasks is a contract too: a route passes parsed input and gets a `TaskResult`; how the task gets the data (cache, external API) is hidden behind it.

## Frontend vs backend

| Frontend (`src/`) | Backend (`server/`) |
|---|---|
| The field, debounce, request objects, cancellation (`AbortController`) | Talking to external APIs, caching |
| URL state, which filter/page the user picked | Filtering, pagination, clamping the page, dropping an unknown filter value |
| Toasts, drawers, loading/disabled states | Data rules: what is stored, what may be added or removed, in what order |
| A mirror of server data in the store | The source of truth |

When in doubt: rules about **data** (what is returned, what is stored, what is allowed) go to the server. Rules about **presentation and interaction** stay in the frontend.

## The contract

- `types/api.ts` holds only types: the data the API returns, the inputs it takes and `ApiError`. Import it with `import type … from '~types/api'`, so nothing resolves it at runtime.
- Change the contract first, then both sides. The type check covers both.

## Conventions

- Same rules as the frontend: max 120 lines per file, imports by branch (see `sa-imports.md`).
- Tests live in `__tests__/` next to the code they cover: tasks with a stubbed global `fetch` (check `result.ok` / `result.data`; spy on `console.error` in failure cases), routes through HTTP requests against the app factory (`createApp()`).
