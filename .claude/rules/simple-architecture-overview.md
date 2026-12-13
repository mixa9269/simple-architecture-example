# Simple Architecture — overview

This project follows **Simple Architecture**, a React architecture inspired by *Clean Architecture* and iOS **VIPER**:

| Letter | Layer | In this project |
|---|---|---|
| **V** | View | the component: JSX + `usePresenter(props)` |
| **I** | Interactor = use case = **Task** | plain verb-named functions in `logic/tasks/` (or `src/tasks/` when reused); the business logic |
| **P** | Presenter | `logic/usePresenter.ts` + hooks: calls tasks, keeps the screen's data from them, UI state, handlers, toasts/navigation |
| **E** | Entity | stores, get/set only: the global Redux Toolkit store in `src/entities/` (app-wide data) and local zustand stores of a feature in `Feature/entities/` |
| **R** | Router | `react-router` (`HashRouter`): pages are route components; navigation and URL state are environment-specific, so they stay in the presenter layer (no own layer) |

The app has its own **backend** (`server/`, Express) with the same idea: thin routes → tasks → in-memory entities.

**Dependencies point one way** — display depends on business logic, code that changes often on code that changes rarely, no cycles; neighbouring layers talk through contracts (see `sa-dependencies.md`):

```
main.tsx → View → Presenter → Tasks → Store        Tasks → api.* → callApi        all → lib/, utils, ~types/
```

## Rules

| Rule | File |
|---|---|
| Direction of dependencies: often-changed code depends on rarely-changed code; View → Presenter → Tasks → Store; no cycles; contracts between layers (dependency inversion); per-layer import bans | `sa-dependencies.md` |
| Routing: pages as route components under `App/`, `HashRouter`; `useNavigate` / `useLocation` / `useSearchParams` only in the presenter layer; tasks never navigate | `sa-routing.md` |
| A component is View only: JSX + `usePresenter(props)`; no logic → no presenter, texts right in JSX | `sa-view-layer.md` |
| The presenter is the bridge between the View and the tasks: calls tasks, keeps their data in `useState` and passes it down as props, returns ready-to-render values; reads only global data from the store; takes props whole; no `setState` in render | `sa-presenter-layer.md` |
| All JS logic of a component lives in its `logic/` folder; tasks in `logic/tasks/` | `sa-logic-folder.md` |
| A task = verb-named arrow function with a contract designed by its caller: `try { await api.x.y() } catch { log }` → returns `{ ok, data \| error }`; no React, no UI library, no display imports; writes the store only for global data | `sa-tasks-layer.md` |
| Servers are called through an API object `api.<domain>.<method>()` (the same shape on the server for an external API): thin typed arrows, only tasks call it; the backend's live stream belongs here too | `sa-api-layer.md` |
| Entities = stores, get/set, no logic: the global Redux Toolkit store for app-wide data; a local zustand store when a feature's children can't keep their logic because it depends on shared state; otherwise a screen's data stays in its presenter | `sa-entities.md` |
| The device storage through `storage.<kind>.<method>()`, the lib module `src/lib/storage/`: one adapter per kind of data, private keys, only tasks use it | `sa-storage.md` |
| `lib/` = integration modules with anything third-party (browser APIs, SDKs): `lib/<module>/` entered via `index.ts`, framework-agnostic `core/`, `adapters/` fit it to the consumers (hooks allowed, `useSyncExternalStore` for browser-state subscriptions); adapters depend on core | `sa-lib.md` |
| Backend: thin Express routes, tasks without `express`, entities as plain in-memory objects; data rules on the server, presentation on the client | `sa-backend.md` |
| Utils: everything util-like (convert, transform, calculate, find) is a named function, even single-use; one verb-named function per file, never `utils.ts`; `logic/utils/` for a presenter, next to the task for a task, a lib module for a reusable domain set; no React, no side effects | `sa-utils.md` |
| Analytics: a lib module with a fire-and-forget `track(name, props)` and an injected sender; events typed in the contract; tasks track outcomes, presenters UI-only actions, one render-nothing component the page views | `sa-analytics.md` |
| Max **120 lines** per file (ESLint `max-lines`), frontend and backend | `sa-file-size-120.md` |
| Each component has its own folder (View, `types.ts` with `Props`, `*.module.css`, `logic/`); single-use children nest inside the parent; folders mirror the UI | `sa-component-tree.md` |
| Imports by tree branch: relative inside the own branch (up and down), `~/` (= `src/` or `server/src/`) only for shared code, never into a sibling branch; the contract via `~types/` | `sa-imports.md` |
| `components/` folders hold reusable components only, used only below in the tree (same for `src/tasks/`) | `sa-reusable-components.md` |

Styles: CSS Modules (`styles.module.css`, may be split into several `*.module.css` in one folder) + CSS variables, no preprocessors.

ESLint enforcement: `eslint/simple-architecture.js` + `eslint/simple-architecture-dependencies.js` (layer import bans, `import-x/no-cycle`), spread into `eslint.config.js`.

## UI library: Mantine

- Render Mantine components (`TextInput`, `Chip`, `Pagination`, `Card`, `Drawer`, …) directly in the View.
- Mantine hooks (`useDisclosure`, …) and `notifications.show` are UI: call them only in a presenter, never in a task.
- Homework logic is hand-written: data fetching (no `useQuery`), debounce, URL state. Don't use `useDebouncedValue` / `usePagination` from `@mantine/hooks` for it.
- Style with `className` / `classNames` + CSS Modules and `--mantine-*` variables, not with computed `style` props.

## Where things live

The rules describe patterns; the code itself is the map. Read the folders instead of relying on a list here.

- `src/App/` — the component tree; folders mirror the UI (`sa-component-tree.md`).
- `src/api/` — the API object over `callApi`; `src/entities/` — the global store; `src/lib/` — integration modules (`core/` + `adapters/`) and small plumbing that is not a task.
- `server/src/` — routes → tasks → entities, plus one folder per external API (`sa-backend.md`).
- `types/` — types both sides use: the API contract and `TaskResult` (named for what is inside, not "shared").
- `eslint/` — the enforced part of these rules.

Tests (Vitest) live in `__tests__/` next to the code they cover and import it relatively (`../usePresenter`): pure functions, hooks and presenters (`renderHook`), tasks with a stubbed `fetch`. Shared test helpers: `src/testUtils/` for the app, `Feature/testUtils/` for one feature's subtree. No tests of Mantine rendering. Two Vitest projects: `web` (jsdom, `src/`) and `server` (node, `server/`).

Goal of the architecture: minimize the human effort to build **and maintain** the system. When in doubt, choose the option that makes the code easier to change later: more small files, clearer abstractions.
