---
description: Simple Architecture — the Router (VIPER's R) is not a layer: pages are route components, navigation and URL state live in the presenter layer through react-router hooks; tasks never navigate
paths:
  - "src/main.tsx"
  - "src/App/**"
  - "src/routes/**"
---

# Routing: the R of VIPER

Navigation is not business logic: "log out" means the same on the web and in a mobile app, but *what happens next* depends on the environment. So the Router gets no own layer — **navigation lives in the presenter layer**, and tasks only return what happened.

## Pages

- `react-router`, set up once in `src/main.tsx` (the composition root): `<SomeRouter><App /></SomeRouter>`. Which router (browser or hash history) is a hosting choice of the project.
- **Every page is a folder in `src/routes/`** (`routes/LoginPage/LoginPage.tsx`, `logic/`, `types.ts`, …), the root of its own component tree (`sa-root-folders.md`).
- **A routes component inside `App/`** (`App/AppRoutes/`) lists the `<Route>`s; it is the only importer of pages. `App.tsx` stays layout. A catch-all `*` route redirects home.

```tsx
// App/AppRoutes/AppRoutes.tsx
<Routes>
  <Route path="/" element={<Shop />} />
  <Route path="/login" element={<LoginPage />} />
  <Route path="*" element={<Navigate to="/" replace />} />
</Routes>
```

**Devices**: a page that differs on mobile picks its desktop or responsive version inside its route; when many pages differ, `App/` gets one routes component per device (`sa-root-folders.md`, "Adapting to devices").

## Who may use what

| Where | Allowed | Why |
|---|---|---|
| View (`*.tsx`) | router **components**: `<Routes>`, `<Route>`, `<Navigate>`, `<Link>` | they are markup: "these are the pages", "redirect here", "a link" |
| Presenter layer (`logic/usePresenter.ts` and its hooks in `logic/`) | `useNavigate`, `useLocation`, `useSearchParams`, `useParams` | deciding *when* and *where* to go is presenter logic |
| Tasks, store, API, `lib/`, utils | nothing from `react-router` | they don't know about the environment; a task returns a result, the presenter navigates |

ESLint: hook calls in a View are errors (`simple-architecture/view-layer`); `react-router` imports are errors in tasks, entities, `src/api`, `lib` and utils (`deps-*`).

## Patterns

- **Go to a page from a handler**: `onLogIn: () => navigate('/login', { state: { from: currentPath } })`.
- **Come back after a detour** (e.g. login): pass `state.from` (`pathname + search` of the current page), read it on the target page with a small pure function that only accepts internal paths (`getReturnPath(location.state)`), fall back to `/`.
- **Redirect driven by state**: when a store change decides the page (logged in → leave the login page), the presenter returns `redirectTo` and the View renders `<Navigate to={redirectTo} replace />`. No imperative `navigate` racing the re-render.
- **The URL is an output, not a trigger.** A handler changes the state and calls the task itself (`onCategoryChange → load({ …params, category })`); the URL follows the state. Never a chain "handler changes the URL → an effect sees it → load": it is harder to follow and loads twice on mistakes.
- **URL state** (`?q=&category=&page=`) is read and written through `useSearchParams` — the initial state from it on the first render, updates with `setSearchParams(…, { replace: true })`. Never `window.location` / `history` directly: the router owns the URL (with hash history the query even lives inside the hash).
- **Tests**: presenters that navigate are rendered inside `MemoryRouter` (a `renderHookInRouter(hook, url, state)` helper in `src/testUtils/`), and assert on the returned `location`.

## Bad

```ts
// a task
navigate('/');                                  // navigation in a task: return a result instead
// a View
const navigate = useNavigate();                 // hook in a View: the presenter returns onX
// a presenter
window.history.replaceState(null, '', `?q=${q}`); // bypasses the router
```
