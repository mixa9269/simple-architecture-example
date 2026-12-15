---
description: Simple Architecture — the root folders of src/: App (the entry), routes (every page), components, features (cross-cutting functionality with an index entry), flows (multi-screen scenarios), modules (domain areas), uiKit; plus how to adapt a project to devices
paths:
  - "src/**/*"
---

# Root folders: where a big project puts its code

The other rules split one component into files. This one splits the whole app into folders, so that a developer finds the code by opening folders, not by searching: where is this page, who uses this code, where does new code go.

```
src/
  main.tsx        # creates the root, renders <App />
  App/            # the entry: the App component, global styles, the routes component, app-wide pieces mounted once
  routes/         # every page, one folder per route
  components/     # components reused across the app
  features/       # functionality that shows up in many places
  flows/          # chains of screens for one business scenario
  modules/        # domain areas that group all of the above
  uiKit/          # the UI kit, when it is not a package
  tasks/  entities/  api/  lib/  testUtils/   # the app-wide layers
```

Create a folder when the project needs it, not up front: a small app has `App/`, `routes/` and the layers; `features/`, `flows/` and `modules/` come when lists grow long or code has no home.

## `App/`

The bright entry point of the app: the `App` component (providers, layout, render-nothing listeners), the global styles (as few as possible; components use CSS Modules), and the **routes component** — the list of `<Route>`s. It is used once, so it lives inside `App/` like any single-use child.

## `routes/`

**Every page is a folder in `src/routes/`** — an exception to "a single-use component lives inside its user". The browser shows one page at a time, so a developer works on one page at a time: open `routes/`, find the screen. A route is then an ordinary component tree: its View, `logic/`, children, a local `components/`, `tasks/`, `entities/`.

- The name is always `routes` — not `pages`, `screens`, `views` — the same in every project.
- Only the routes component in `App/` imports a page (ESLint `import-paths`, `routeEntry`). Code two pages share moves to a shared folder.

## `features/`

**Functionality that sticks out in many places** of the app and has no single owner: alerts (toasts), widgets of a dashboard, video covers in every size, a post or a message renderer. It is the project's own functionality — technical or business — kept in one place instead of a component in one folder and its store and actions in another.

```
features/alerts/
  index.ts          # the only entry: what the app uses (addAlert, <Alerts />, <AlertLink />)
  components/       # the feature's components
  store/            # the store + plain functions over it: addAlert(), removeAlert(), getCurrentAlert(), useCurrentAlert()
  tasks/  utils/
```

- **One entry**: the rest of the app imports only `~/features/<feature>` (its `index.ts`), never its internals (ESLint `import-paths`, as for lib modules).
- **Its store is hidden behind plain functions** (`addAlert`, `getCurrentAlert` for tasks, `useCurrentAlert` for presenters): callers don't know which store library is inside (dependency inversion, `sa-entities.md`). It is an independent store of the feature, not a part plugged into the global one.
- **Feature vs lib**: `lib/` integrates something third-party (a browser API, an SDK, a protocol); a feature is functionality of the product (`sa-lib.md`).

## `flows/`

**A chain of screens for one business scenario**: verifying a customer, signing up, booking a room, buying a ticket. The screens go in a set order towards one goal, so they live together:

```
flows/signup/
  routes/        # the screens of the flow
  components/    # reused by its screens
  tasks/  entities/  utils/   # the flow's tasks and its shared store
```

Its routes are listed by the routes component like any page. A flow keeps `routes/`, `components/` and `tasks/` of the root folders short.

## `modules/`

When the root folders grow into long flat lists (50 routes, a hundred components), group the code by **domain area**: an idea that unites screens, flows, features and components that are not one flow — authorization (login, sign-up, a forgotten password), a video feed, relations between users.

```
modules/auth/
  routes/  flows/  features/  components/  tasks/  utils/  entities/
```

- **No `index.ts`, not encapsulated.** A module only groups code; everything inside is shared like the same folders in `src/`. A screen of one module may use a component of another. An index file would invite import cycles.
- **Imports into a module go through `~/modules/<module>/…`**, between its folders too: they are different branches (`sa-imports.md`).
- **No `lib/` in a module**: a protocol doesn't care which domain's data it carries; adapters serve different needs.
- **The root folders stay**: code that fits no module (an alerts feature, an about page) stays in `src/features/`, `src/routes/`.

## `uiKit/`

The base components of the design system. Usually shared between projects, so a package or a monorepo library; until then a `src/uiKit/` folder that can be extracted later. Show it in Storybook. Start it on day one: other teams will ask for the components you already have.

## Adapting to devices

From simple to complex; pick by how much the designs differ:

1. **The same pages, other sizes** → CSS media queries, nothing else.
2. **A few pages differ** → inside such a route, a View picks the desktop or the responsive version; the components both versions share go to the route's own `components/`. The rest of the project doesn't know.
3. **Many pages differ** → separate routes components per device in `App/` (desktop, mobile); the routes they share stay shared.
4. **Different products with the same business logic** (desktop, mobile web, a native app) → separate projects in a monorepo; tasks, utils and lib modules are shared code built into each project.

## Other setups

- **Micro-frontends**: the entry components the host loads live in `exposes/`; they render routes from `routes/` or contain their code directly when small.
- **Frameworks with their own conventions** (e.g. server actions next to tasks): add the folder they need (`actions/` next to `tasks/`). The architecture is a plan, not a cage: what matters is that the folders keep telling a developer where the code is.
