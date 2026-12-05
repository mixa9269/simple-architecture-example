---
description: Simple Architecture — lib/ holds integration modules with anything third-party (browser APIs, SDKs, a live stream from our server): lib/<module>/ with index.ts as the only entry, core/ (framework-agnostic wrappers, rarely changed) and adapters/ (fit the core to the consumers, hooks allowed); adapters depend on core, never the reverse
paths:
  - "src/lib/**"
---

# `lib/`: integration modules

The business needs the *result* of an integration — "is this flag on", the saved email, "run the search after a pause" — not how it was obtained. So every integration with something third-party lives in a module of `src/lib/` and hides its implementation behind a small interface of our own:

- a browser API: `localStorage`, `EventSource`, timers, geolocation, window size, the clipboard;
- an SDK or a service: maps, analytics, push notifications.

Requests to our backend stay in `src/api/` (`sa-api-layer.md`). Small app-wide plumbing that integrates nothing (result builders, pure helpers) stays as single files at the top of `lib/`, without `core/` and `adapters/`.

## Structure

```
src/lib/featureFlags/
  index.ts                     # the only entry: re-exports what consumers use
  core/openEventStream.ts      # EventSource wrapper: (url, handlers) → close(); knows nothing about flags
  adapters/flagsState.ts       # the flags last received + listeners (the external store)
  adapters/connectFeatureFlags.ts, useFeatureFlag.ts, getFeatureFlag.ts
  __tests__/
```

- **`core/`** — generic wrappers over the external thing: a new interface over the browser API or the service, more convenient for us. Framework-agnostic (no React, no Mantine, nothing of the app): the same core would work in a Vue or jQuery project. Returns raw data, so different adapters can use it differently. Changes almost never.
- **`adapters/`** — fit the core to what the consumers need: convert the raw data to our format, keep the integration's state, integrate with React. Change often.
- **Adapters import core; core never imports adapters.** What changes often depends on what changes rarely (`sa-dependencies.md`), so a new adapter never touches the core.

## Design the interface first

Start with how the caller wants to use the module, then implement it — otherwise the implementation dictates the interface. It is the same contract as between a presenter and a task (`sa-dependencies.md`):

```ts
const isRows = useFeatureFlag('showCardRows');            // what the presenter wants
const search = useDebounce(submitQuery, SEARCH_DEBOUNCE_MS);
```

## Adapters

- **The React side stays thin.** A hook adapter only connects React to a plain object or function that does the work (`useDebounce` keeps one `createDebounce(...)`).
- **Hook + function pair** when both are needed: `useFeatureFlag(name)` subscribes and re-renders on change; `getFeatureFlag(name)` reads once, e.g. in a click handler. Write only the adapters the project uses.
- **A subscription to external state** (a live stream, window size, online) is a hook over `useSyncExternalStore(subscribe, getSnapshot)`, not `useEffect` + `useState` + `addEventListener`. `getSnapshot` returns a primitive (or the same reference): a new object on each call re-renders forever.
- **The state of the integration** (the flags last received) may live in the module as that external store. App data — what the user works with — still goes to `entities/` (`sa-entities.md`).

```ts
// src/lib/featureFlags/adapters/useFeatureFlag.ts
export const useFeatureFlag = (name: FeatureFlagName): boolean =>
  useSyncExternalStore(subscribe, () => readFlag(name));
```

## Who uses it

- **Presenters** use hook and function adapters for the environment and the UI: a flag, a debounce, the screen size.
- **Tasks** use them when the result is part of a use case (saving to the device storage). A connection that needs our backend's URL is opened by a task: the URL comes from the API object (only `src/api/` knows the backend), and the task returns a way to close it.
- A lib module imports nothing of the app: no `~/App/*`, store, tasks, `~/api/*`, Mantine or `react-router` (ESLint `deps-lib`, `deps-lib-core`, `deps-lib-adapters`). It may use `~types/*`.

## Imports

- From outside the module — **only through its index**: `import { useFeatureFlag } from '~/lib/featureFlags'`. The `core/` and `adapters/` files are its internals (ESLint `import-paths`, message `libEntry`).
- Inside the module — relative paths (`../core/openEventStream`), see `sa-imports.md`.

## Tests

In `__tests__/` of the module, through its index. Stub the browser API (`EventSource`: `src/testUtils/eventSourceTestUtils.ts`; timers: `vi.useFakeTimers()`); hooks with `renderHook`.

## Bad

```ts
window.addEventListener('resize', onResize);                    // in a presenter: a lib adapter
const timer = useRef(setTimeout(…));                            // a hand-made debounce in a presenter: useDebounce
import { useState } from 'react';                               // in core/: React belongs to adapters
import { setFlags } from '../adapters/flagsState';              // in core/: core never imports adapters
import { readFlag } from '~/lib/featureFlags/adapters/flagsState'; // from a feature: use '~/lib/featureFlags'
new EventSource(url);                                           // in a task or presenter: lib/featureFlags
```

## Checklist

- Integration with something third-party? → a module in `src/lib/<module>/`.
- `index.ts` exports exactly what consumers use; nothing imports `core/` or `adapters/` from outside.
- `core/` has no React and no imports from `adapters/`; adapters do the converting and the React part.
- Subscriptions to external state go through `useSyncExternalStore` with a primitive snapshot.
