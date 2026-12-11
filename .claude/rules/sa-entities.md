---
description: Simple Architecture — Entities are stores, get/set only: the global Redux Toolkit store for app-wide data, and a local zustand store of a feature when its children's logic depends on shared state; otherwise a screen's data, loading and errors live in its presenter
paths:
  - "src/entities/**"
  - "src/**/entities/**"
  - "src/**/logic/**"
  - "src/**/tasks/**"
---

# Entities: the stores

In VIPER the **Entity** is data plus the methods that update it. In our app there are two kinds of store:

| Store | For | Where | Library |
|---|---|---|---|
| **Global** | data the whole app needs (the session, the favorites) | `src/entities/` | Redux Toolkit |
| **Local (feature)** | the state of one feature whose children's logic depends on it (the search of `ShowsExplorer`) | `Feature/entities/` | zustand (`createStore` from `zustand/vanilla`) |

The global store is described first; the local store has its own section below.

The whole app depends on the store (see `sa-dependencies.md`), so it is the **most sensitive place**: a change in it can break any layer. Two rules follow:

1. **Minimize what is stored.**
2. **Minimize who reads and writes it.**

## Only global data

The store is for information the **whole app** needs — the lecture's example is the current user (avatar in the header, name in the order, …). Ours are exactly that: the **session** (the logged-in email: header, stars, favorites requests) and the user's **favorites** (the star on every card and the counter in the header) — read in unrelated parts of the UI.

Test: *would two independent screens or features read it?* If not, it does not go to the store.

**Not in the store** — even when several components of one screen use it:

- loading flags and errors of a request;
- the data of one screen or one subtree (search results, a form, a list's page and filter);
- UI state (a drawer's `opened`, a star's `isPending`, a timer) — unless distant components share it (see below).

The task **returns** that data; the presenter of the component that owns it keeps it in `useState` and passes it down as props (see `sa-presenter-layer.md`, `sa-tasks-layer.md`):

```ts
// presenter: the store is not involved at all
const [videos, setVideos] = useState<Video[]>([]);
const [error, setError] = useState<string | null>(null);
// …
const result = await loadHomePageVideos();
if (result.ok) setVideos(result.data); else setError(result.error);
```

No action, reducer, selector or type to add, nothing global to break. Keep the store small enough that anyone sees at a glance what is global — about a dozen entities for a whole app.

## Local feature stores

**Start with the presenter**: a screen's data lives in `useState` of the component that owns it and goes down as props. The course author's signal to move it into a store:

> сигналом к стору служит, если я не могу спустить логику на дочерние компоненты из-за завязанности на стейт

When the children's logic climbs up to the parent only because it needs the shared state — pagination can't load a page without the query and the genre, so the loading moves up next to them — the parent becomes a "god presenter". Then move that state into a **local store of the feature**:

```
Shop/
  entities/productsStore.ts      # createStore (zustand/vanilla): state + EMPTY_STATE, get/set only
  entities/productsSelectors.ts  # selectStatus, selectSelectedPage, … (pure)
  tasks/                         # loadProducts, openPage(page), filterBy(category), … — read params from the store
  Pagination/logic/usePresenter.ts   # useStore(productsStore, selectSelectedPage); onChange → openPage
```

- **Tasks** read what they need and write the result: `const { params } = productsStore.getState(); …; productsStore.setState({ page })`. A child calls `openPage(2)` — the task takes the query and the filter from the store itself.
- **Presenters** read with `useStore(store, selector)` from `zustand`. Selectors return primitives or references kept in the store (`state.page?.shows ?? NO_SHOWS` with a module constant); for a new object, use `useShallow`.
- **Each child owns its logic**: the field its debounce, the pagination its page change, the list what it renders. The parent is layout plus the feature's lifetime (start from the URL on mount, `reset…()` on unmount, URL sync).
- The store file has no React (`zustand/vanilla`), so tasks and tests use it directly; ESLint `deps-entities` covers `src/**/entities/**`.
- Only the feature's components read it — it is not global. The same idea works for UI state that distant components share (a header button opens a drawer rendered elsewhere): a tiny store of one concern, written by the presenters directly (`sa-presenter-layer.md`, "Writing the store directly").

Reference implementation: `src/App/ShowsExplorer/` (`entities/`, `tasks/`, children without props).

## Shape

```
src/entities/
  store.ts                     # configureStore({ reducer: { cart, user, … } }), RootState
  cart/
    cartSlice.ts               # createSlice: set-only reducers + selectors of one entity
```

- One slice per entity, in its own folder. Selectors live next to the slice (`selectCartItems`, `selectIsInCart(id)`); when they grow, they move to `<entity>Selectors.ts` in the same folder.
- **Only get/set** ("the store is a database"): set-only reducers (`cartReceived(items)`) and selectors. **No logic and no requests** in the store — no async `fetch` methods (as Zustand's docs suggest); loading is a task's job.
- Actions and selectors exist to **reduce coupling** to the store's shape: callers depend on `selectIsInCart(id)`, not on `state.cart.items`.
- Derived values are selectors, wrapping pure functions kept in the entity folder; `createSelector` when the result is a new object or array.
- Entities import nothing above them: no React, no components, no tasks, no API (ESLint `deps-entities`).
- If the server owns the data (favorites), the store is only its **mirror**: the server decides, its answer replaces the slice.
- **Optimistic updates** (the UI reacts before the server answers): the task writes the expected value first, the server's answer replaces it, and on an error the task rolls back **only its own change** (re-apply the inverse to the current state, not a snapshot — other changes may have happened meanwhile). See `sa-tasks-layer.md`.

## The session

The logged-in user is the textbook global entity (`entities/session/`: `user: User | null`, `sessionStarted(user)`, `sessionEnded`, `selectUserEmail`, `selectIsLoggedIn`). The payload is an object, so a new field (a name, an avatar) doesn't break the callers.

- **Surviving a reload**: the email is saved through `storage.session` from `~/lib/storage` (see `sa-storage.md`) by the login task, and a global task `restoreSession()` is called once from `main.tsx` **before the first render** — so the UI never flashes "Log in" for a logged-in user.
- **Logout** is a task too (`src/tasks/logOut.ts`): forget the saved email, `sessionEnded()`, and clear the user's data in the store (`favoritesReceived([])`). Data that belongs to the user lives on the server and comes back with the next login.
- The store never decides *who* may do what — that is the server's rule; the client only mirrors who is logged in.

## Who uses the store how

| Layer | How |
|---|---|
| Presenter (`logic/usePresenter.ts`, hooks) | `useSelector(selectX)` — only presenters that really need global data |
| Task (`logic/tasks/*`, `tasks/*`) | `import { store } from '~/entities/store'` → `store.dispatch(action)`, `store.getState()` — only for global data, e.g. after `await api.cart.add(id)` |
| Presenter / task of a feature with a local store | `useStore(featureStore, selectX)` / `featureStore.getState()`, `setState(…)` (see "Local feature stores") |
| View | never: it gets everything from its presenter (ESLint `deps-view`) |
| `src/main.tsx` | `<Provider store={store}>` |

Using the store object directly from a task is an official API of Redux (and of MobX, Zustand). No redux-thunk / saga needed.

## Tests

Use the real store: wrap `renderHook` in a `Provider` (`~/testUtils/storeTestUtils.ts`) and reset the slice in `beforeEach` (e.g. a `setCart([])` helper). A local store needs no provider: reset it with its task in `beforeEach` (`resetSearch()`) and put it into a state with a helper (`setSearch(partial)` in the feature's `testUtils/`). Presenters that keep their data locally need no store in tests at all.
