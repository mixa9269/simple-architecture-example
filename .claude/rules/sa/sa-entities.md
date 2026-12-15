---
description: Simple Architecture — Entities are stores, get/set only: a global store for app-wide data, and a local store of a feature when its children's logic depends on shared state; otherwise a screen's data, loading and errors live in its presenter
paths:
  - "src/entities/**"
  - "src/**/entities/**"
  - "src/**/logic/**"
  - "src/**/tasks/**"
---

# Entities: the stores

In VIPER the **Entity** is data plus the methods that update it. An app has two kinds of store:

| Store | For | Where |
|---|---|---|
| **Global** | data the whole app needs (the session, the cart) | `src/entities/` |
| **Local (feature)** | the state of one feature whose children's logic depends on it (a search with its filters and pages) | `Feature/entities/` |

The global store is described first; the local store has its own section below.

The whole app depends on the store (see `sa-dependencies.md`), so it is the **most sensitive place**: a change in it can break any layer. Two rules follow:

1. **Minimize what is stored.**
2. **Minimize who reads and writes it.**

## Only global data

The store is for information the **whole app** needs — the textbook example is the current user (avatar in the header, name in the order, …), or a cart whose counter sits in the header while every card has an add button: read in unrelated parts of the UI.

Test: *would two independent screens or features read it?* If not, it does not go to the store.

**Not in the store** — even when several components of one screen use it:

- loading flags and errors of a request;
- the data of one screen or one subtree (search results, a form, a list's page and filter);
- UI state (a drawer's `opened`, a button's `isPending`, a timer) — unless distant components share it (see below).

The task **returns** that data; the presenter of the component that owns it keeps it in `useState` and passes it down as props (see `sa-presenter-layer.md`, `sa-tasks-layer.md`):

```ts
// presenter: the store is not involved at all
const [videos, setVideos] = useState<Video[]>([]);
const [error, setError] = useState<string | null>(null);
// …
const result = await loadHomePageVideos();
if (result.ok) setVideos(result.data); else setError(result.error);
```

No action, selector or type to add, nothing global to break. Keep the store small enough that anyone sees at a glance what is global — about a dozen entities for a whole app.

## Local feature stores

**Start with the presenter**: a screen's data lives in `useState` of the component that owns it and goes down as props. The course author's signal to move it into a store:

> сигналом к стору служит, если я не могу спустить логику на дочерние компоненты из-за завязанности на стейт

When the children's logic climbs up to the parent only because it needs the shared state — pagination can't load a page without the query and the filter, so the loading moves up next to them — the parent becomes a "god presenter". Then move that state into a **local store of the feature**:

```
Shop/
  entities/productsStore.ts      # the store: state + EMPTY_STATE, get/set only, no React
  entities/productsSelectors.ts  # selectStatus, selectSelectedPage, … (pure)
  tasks/                         # loadProducts, openPage(page), filterBy(category), … — read params from the store
  Pagination/logic/usePresenter.ts   # reads selectSelectedPage from the store; onChange → openPage
```

- **Tasks** read what they need and write the result: `const { params } = productsStore.getState(); …; productsStore.setState({ page })`. A child calls `openPage(2)` — the task takes the query and the filter from the store itself.
- **Presenters** read with a hook over the store and a selector. Selectors return primitives or references kept in the store (`state.page?.items ?? NO_ITEMS` with a module constant); a new object on every read re-renders forever.
- **Each child owns its logic**: the field its debounce, the pagination its page change, the list what it renders. The parent is layout plus the feature's lifetime (start from the URL on mount, `reset…()` on unmount, URL sync).
- The store file has no React, so tasks and tests use it directly; ESLint `deps-entities` covers `src/**/entities/**`.
- **A feature or a flow** (`sa-root-folders.md`) keeps its own store inside it, behind plain functions — `addAlert()`, `getCurrentAlert()` for tasks, `useCurrentAlert()` for presenters — so its callers never see the store library (dependency inversion).
- Only the feature's components read it — it is not global. The same idea works for UI state that distant components share (a header button opens a drawer rendered elsewhere): a tiny store of one concern, written by the presenters directly (`sa-presenter-layer.md`, "Writing the store directly").

## Shape

```
src/entities/
  store.ts                     # the global store, assembled from the entities; RootState
  cart/
    cartSlice.ts               # one entity: set-only updates + its selectors
```

- One module per entity, in its own folder. Selectors live next to it (`selectCartItems`, `selectIsInCart(id)`); when they grow, they move to `<entity>Selectors.ts` in the same folder.
- **Only get/set** ("the store is a database"): set-only updates (`cartReceived(items)`) and selectors. **No logic and no requests** in the store — no async `fetch` methods, even where a store library's docs suggest them; loading is a task's job.
- Actions and selectors exist to **reduce coupling** to the store's shape: callers depend on `selectIsInCart(id)`, not on `state.cart.items`.
- Derived values are selectors, wrapping pure functions kept in the entity folder; memoize them when the result is a new object or array.
- Entities import nothing above them: no React, no components, no tasks, no API (ESLint `deps-entities`).
- If the server owns the data, the store is only its **mirror**: the server decides, its answer replaces the entity.
- **Optimistic updates** (the UI reacts before the server answers): the task writes the expected value first, the server's answer replaces it, and on an error the task rolls back **only its own change** (re-apply the inverse to the current state, not a snapshot — other changes may have happened meanwhile). See `sa-tasks-layer.md`.

## The session

The logged-in user is the textbook global entity (`entities/session/`: `user: User | null`, `sessionStarted(user)`, `sessionEnded`, `selectIsLoggedIn`). The payload is an object, so a new field (a name, an avatar) doesn't break the callers.

- **Surviving a reload**: the login task saves the user through the device storage (`sa-storage.md`), and a global task restores it once from `main.tsx` **before the first render** — so the UI never flashes "Log in" for a logged-in user.
- **Logout** is a task too (`src/tasks/`): forget the saved user, end the session, and clear the user's data in the store. Data that belongs to the user lives on the server and comes back with the next login.
- The store never decides *who* may do what — that is the server's rule; the client only mirrors who is logged in.

## Who uses the store how

| Layer | How |
|---|---|
| Presenter (`logic/usePresenter.ts`, hooks) | reads a selector through the store's hook — only presenters that really need global data |
| Task (`logic/tasks/*`, `tasks/*`) | `import { store } from '~/entities/store'` → `store.dispatch(action)`, `store.getState()` — only for global data, e.g. after `await api.cart.add(id)` |
| Presenter / task of a feature with a local store | the store's hook with a selector / `featureStore.getState()`, `setState(…)` (see "Local feature stores") |
| View | never: it gets everything from its presenter (ESLint `deps-view`) |
| `src/main.tsx` | provides the global store to React |

Using the store object directly from a task is an official API of the common store libraries. No middleware (thunks, sagas) needed.

## Tests

Use the real store: wrap `renderHook` in the store's provider (a helper in `~/testUtils/`) and reset the entity in `beforeEach` (e.g. a `setCart([])` helper). A local store needs no provider: reset it with its task in `beforeEach` (`resetSearch()`) and put it into a state with a helper (`setSearch(partial)` in the feature's `testUtils/`). Presenters that keep their data locally need no store in tests at all.
