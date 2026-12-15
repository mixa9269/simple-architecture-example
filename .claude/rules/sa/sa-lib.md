---
description: Simple Architecture — lib/ holds integration modules with anything third-party (browser APIs, SDKs) and app-wide state of an integration (the values it last received): lib/<module>/ with index.ts as the only entry, core/ (framework-agnostic wrappers, rarely changed) and adapters/ (fit the core to the consumers, hooks allowed); adapters depend on core, never the reverse
paths:
  - "src/lib/**"
---

# `lib/`: integration modules

The business needs the *result* of an integration — "is the device online", the saved user, "run the search after a pause" — not how it was obtained. So every integration with something third-party lives in a module of `src/lib/` and hides its implementation behind a small interface of our own:

- a browser API: `localStorage`, timers, geolocation, window size, the clipboard;
- an SDK or a service: maps, analytics, push notifications.

Communication with our backend — requests and its live stream — stays in `src/api/` (`sa-api-layer.md`); a lib module may keep what a task received from there and give access to it. **Lib vs feature**: a lib module integrates something third-party — a protocol doesn't care which data it carries. Functionality of the product that shows up in many places (alerts, widgets) is a feature in `src/features/` (`sa-root-folders.md`). Small app-wide plumbing that integrates nothing (result builders, a pure helper) stays as single files at the top of `lib/`, one purpose per file, without `core/` and `adapters/`.

## Structure

```
src/lib/<module>/
  index.ts                     # the only entry: re-exports what consumers use
  core/<wrapper>.ts            # a framework-agnostic wrapper or plain store
  adapters/<consumer>.ts       # hooks and functions fitted to the consumers
  __tests__/
```

- **`core/`** — generic wrappers over the external thing: a new interface over the browser API or the service, more convenient for us. Framework-agnostic (no React, no UI library, nothing of the app): the same core would work in a Vue or jQuery project. Returns raw data, so different adapters can use it differently. Changes almost never.
- **`adapters/`** — fit the core to what the consumers need: convert the raw data to our format, keep the integration's state, integrate with React. Change often.
- **Adapters import core; core never imports adapters.** What changes often depends on what changes rarely (`sa-dependencies.md`), so a new adapter never touches the core.

## Design the interface first

Start with how the caller wants to use the module, then implement it — otherwise the implementation dictates the interface. It is the same contract as between a presenter and a task (`sa-dependencies.md`):

```ts
const isOnline = useOnline();                             // what the presenter wants
const search = useDebounce(submitQuery, SEARCH_DEBOUNCE_MS);
```

## Adapters

- **The React side stays thin.** A hook adapter only connects React to a plain object or function that does the work (`useDebounce` keeps one `createDebounce(...)`).
- **Hook + function pair** when both are needed: `useOnline()` subscribes and re-renders on change; `isOnline()` reads once, e.g. in a click handler. Write only the adapters the project uses.
- **A subscription to external state** (a live stream, window size, online) is a hook over `useSyncExternalStore(subscribe, getSnapshot)`, not `useEffect` + `useState` + `addEventListener`. `getSnapshot` returns a primitive (or the same reference): a new object on each call re-renders forever.
- **The state of the integration** (the values last received) may live in the module as that external store. App data — what the user works with — still goes to `entities/` (`sa-entities.md`).

```ts
// src/lib/network/adapters/useOnline.ts
export const useOnline = (): boolean =>
  useSyncExternalStore(subscribeToOnline, readOnline);
```

## Utility modules

A set of reusable helpers of **one domain** — dates (`formatPostedAt`, `formatEventDate`), prices, the device storage — is a lib module too, named after the domain (`src/lib/dates/`), entered through its `index.ts`. Its consumers call a few functions; the smaller functions they are built from are its internals. A `utils/` folder inside a lib module only when the module is big. Single-use helpers stay with their owner (`sa-utils.md`).

## Who uses it

- **Presenters** use hook and function adapters for the environment and the UI: a flag, a debounce, the screen size.
- **Tasks** use them when the result is part of a use case (saving to the device storage) or to hand over what the server sent (a setter of the module).
- A lib module imports nothing of the app: no app code (`~/App`, `~/routes`, `~/components`, `~/features`, …), store, tasks, `~/api/*`, the UI library or `react-router` (ESLint `deps-lib`, `deps-lib-core`, `deps-lib-adapters`). It may use `~types/*`.

## Imports

- From outside the module — **only through its index**: `import { useOnline } from '~/lib/network'`. The `core/` and `adapters/` files are its internals (ESLint `import-paths`, message `libEntry`).
- Inside the module — relative paths (`../core/<file>`), see `sa-imports.md`.

## Tests

In `__tests__/` of the module, through its index. Stub the browser API (timers: `vi.useFakeTimers()`); hooks with `renderHook`.

## Bad

```ts
window.addEventListener('resize', onResize);                    // in a presenter: a lib adapter
const timer = useRef(setTimeout(…));                            // a hand-made debounce in a presenter: useDebounce
import { useState } from 'react';                               // in core/: React belongs to adapters
import { useOnline } from '../adapters/useOnline';              // in core/: core never imports adapters
import { readOnline } from '~/lib/network/core/onlineState';    // from a feature: use '~/lib/network'
new EventSource(url);                                           // anywhere but src/api/: the API object's stream
```

## Checklist

- Integration with something third-party? → a module in `src/lib/<module>/`.
- `index.ts` exports exactly what consumers use; nothing imports `core/` or `adapters/` from outside.
- `core/` has no React and no imports from `adapters/`; adapters do the converting and the React part.
- Subscriptions to external state go through `useSyncExternalStore` with a primitive snapshot.
