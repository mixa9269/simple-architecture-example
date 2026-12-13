---
description: Simple Architecture — servers are called through an API object api.<domain>.<method>() over one transport; thin typed arrow methods that throw; only tasks call it; identity is passed in by the task; the backend's live stream belongs here too; the same shape on the server for an external API
paths:
  - "src/api/**"
  - "src/**/tasks/**"
  - "server/src/tasks/**"
---

# API object: `api.<domain>.<method>()`

A task talks to a server through an **API object**, grouped by domain. The task reads like the use case: `await api.cart.add(id)`. It doesn't say how the request travels (HTTP, headers, base URL, query string).

This is **dependency inversion** for libraries and transports (see `sa-dependencies.md`): the app depends on a small interface of our own (`api.products.search(query, signal)`), and only one module — the transport (`callApi`) — knows `fetch`, URLs and headers. Moving to another HTTP client, adding a token or switching to sockets touches that module only; the tasks, presenters and Views keep working.

## Frontend: `src/api/`

```
src/api/
  callApi.ts       # transport: base URL, fetch, JSON, throws Error(server message)
  <domain>.ts      # one file per domain: export const products = { search: (query, signal?) => … }
  api.ts           # export const api = { products, cart, … }
```

```ts
// src/api/cart.ts
export const cart = {
  list: (signal?: AbortSignal) => callApi<CartAnswer>('/api/cart', { signal }),
  add: (productId: number) => callApi<AddToCartAnswer>(`/api/cart/${productId}`, { method: 'POST' }),
};
```

## Identity and errors

- **The API layer doesn't know who is logged in** — it must not read the store (`deps-api`). A task reads the user from the store and passes it in explicitly: `api.cart.list(user, signal)`; the transport sends it (a header, a token). The dependency stays one-way: task → store, task → API.
- **The transport throws an `HttpError`** (`status` + the server's message) for a non-2xx answer. It is re-exported from `~/api/api`, so tasks can branch on it without touching the transport: `if (error instanceof HttpError && error.status === 401) logOut()`.

## Live stream from the backend

Messages the server pushes (Server-Sent Events, a socket) are communication with the backend too, so they live here, not in `lib/`:

- **One connection for the whole app.** A transport next to `callApi` wraps the connection (URL, JSON, skipping malformed messages); one API method `listen(onMessage)` returns `stop`.
- **Messages are a typed union with a `type`** in `~types/`. A new kind of message is a new member, not a new connection.
- **Who listens**: a component that renders nothing (`return null`), mounted once near the root. Its presenter opens the stream in `useEffect` through a task and closes it on unmount.
- **Who sorts**: a task called for every message: a `switch` on `type` hands each one to its consumer (a lib module's setter, the store) and skips types it doesn't know.

## Server: an external API

The same shape for an external API the server calls: one folder per API (`server/src/<externalApi>/`) with an API object (`weather.forecast.get(city)`) over its own transport. Caching is a business rule, so it is **not** in the API object: a task wraps the call (`loadCached(key, () => weather.forecast.get(city))`).

## Rules

- **One file per domain**, assembled in one object (`api.ts` on the client, `<externalApi>.ts` on the server). Methods are named by what they do in the domain: `search`, `get`, `list`, `toggle`.
- **Methods are thin arrow functions**: build the path/params, call the transport, return the typed answer (types from `~types/` or the raw API types). No business logic, no store, no state.
- **They throw** (the transport throws an `Error` with the server's message) and **catch nothing**. The calling task catches and turns the error into a result (see `sa-tasks-layer.md`).
- They take an `AbortSignal` when the call can be cancelled.
- **Only tasks call the API object.** Presenters and Views never do. Tasks never call a transport or `fetch` directly.

ESLint: `fetch` and the transports are errors in tasks. `function` exports are errors in the API objects.

## Bad

```ts
await callApi(`/api/cart/${id}`, { method: 'POST' });                 // in a task: use api.cart.add(id)
await fetch('https://api.example.com/forecast/berlin');               // in a server task: use the external API object
export const cart = { add: async (id) => { try { … } catch { … } } }; // catching in the API layer
export function list() { … }                                          // function declaration
```
