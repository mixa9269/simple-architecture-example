---
description: This project's frontend stack under Simple Architecture — Mantine (components in Views, hooks and notifications in presenters only), Redux Toolkit for the global store, zustand for local feature stores, HashRouter for GitHub Pages, the ~/ and ~types/ alias config
paths:
  - "src/**/*"
  - "tsconfig*.json"
  - "vite.config.ts"
---

# Frontend stack

How the SA rules (`sa-*.md`) map to the libraries of this app.

## UI library: Mantine

- Render Mantine components (`TextInput`, `Pagination`, `Drawer`, …) directly in the View.
- Mantine hooks (`useDisclosure`, …) and `notifications.show` (the toasts) are UI: call them only in a presenter, never in a task, util or lib module (ESLint `deps-*`).
- Homework logic is hand-written: data fetching (no `useQuery`), debounce, URL state. Don't use `useDebouncedValue` / `usePagination` from `@mantine/hooks` for it.
- Style with `className` / `classNames` + CSS Modules and `--mantine-*` variables, not with computed `style` props.
- No tests of Mantine rendering.

## Global store: Redux Toolkit

- One `createSlice` per entity in `src/entities/<entity>/`: set-only reducers + selectors; `createSelector` when a derived result is a new object or array.
- Presenters read with `useSelector`; a trivial UI change may `useDispatch()` a set-only action. Tasks use `store.dispatch` / `store.getState()` directly. No redux-thunk / saga.
- Global data here is the **session** (the logged-in email) and the user's **favorites** (a mirror of the server: its answer replaces the slice). Anything else stays in a presenter or a local store.
- Tests render hooks inside the `Provider` from `src/testUtils/` and reset the slices in `beforeEach`.

## Local feature stores: zustand

- `createStore` from `zustand/vanilla` in `Feature/entities/` (no React in the store file); presenters read with `useStore(store, selector)`, and `useShallow` when a selector builds a new object.
- The search is the feature with a local store: the field, the genres, the list and the pagination each call their own task over it.

## Router: `HashRouter`

The app is served as static files from GitHub Pages: a reload of `/login` would be a 404 there, a reload of `#/login` is not. So `src/main.tsx` uses `<HashRouter>`, and the query lives inside the hash: URL state goes only through `useSearchParams`.

## Aliases

- `~/` = `src/`: `tsconfig.app.json` → `paths`, `vite.config.ts` → `resolve.alias`, Vitest project `web` (jsdom).
- `~/` = `server/src/`: `server/tsconfig.json` → `paths`, resolved by `tsx` at runtime, Vitest project `server` (node).
- `~types/` = `types/` on both sides.
