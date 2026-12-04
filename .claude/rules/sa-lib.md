---
description: Simple Architecture — lib/ holds integration modules with anything third-party (browser APIs, SDKs, push): lib/<module>/ with index.ts as the only entry, core/ (framework-agnostic wrappers, rarely changed) and adapters/ (fit the core to the consumers, hooks allowed); adapters depend on core, never the reverse
paths:
  - "src/lib/**"
---

# `lib/`: integration modules

The business needs the *result* of an integration — the user's address, "is this a desktop", a push message — not how it was obtained. So every integration with something third-party lives in a module of `src/lib/` and hides its implementation behind a small interface of our own:

- a browser API: geolocation, window size, clipboard, online status, the keyboard;
- an SDK or a service: maps, analytics, push notifications (Firebase, APNs, sockets).

Our backend and the device storage follow the same idea as their own layers: `src/api/` (`sa-api-layer.md`) and `src/storage/` (`sa-storage.md`). Small app-wide plumbing that integrates nothing stays as single files at the top of `lib/` (`lib/taskResult.ts`).

## Structure

```
src/lib/location/
  index.ts          # the only entry: re-exports what consumers use
  core/             # getCurrentCoordinates.ts, getAddressByCoordinates.ts
  adapters/         # useCurrentAddress.ts (hook), getMyAddress.ts (function), toAddress.ts (converter)
  __tests__/
```

- **`core/`** — generic wrappers over the external thing: a new interface over the browser API or the service, more convenient for us. Framework-agnostic (no React, no Mantine, nothing of the app): the same core would work in a Vue or jQuery project. Returns raw data (`getAddressByCoordinates` returns the maps answer as is), so different adapters can use it differently. Changes almost never.
- **`adapters/`** — fit the core to what the consumers need: combine core calls (`getMyAddress` = coordinates → raw address → `toAddress`), convert the raw answer to our format, integrate with React. Change often: a new form needs a district, another screen loads on mount instead of on click.
- **Adapters import core; core never imports adapters.** What changes often depends on what changes rarely (`sa-dependencies.md`), so a new adapter never touches the core.

## Design the interface first

Start with how the caller wants to use the module, then implement it — otherwise the implementation dictates the interface. It is the same contract as between a presenter and a task (`sa-dependencies.md`):

```ts
// what the presenter wants
const { getAddress, isLoading, error } = useCurrentAddress({ onAddress: setAddress });
```

## Adapters

- **The React side stays thin.** A hook adapter only keeps the state (`isLoading`, `error`) and calls a plain function adapter that does the work. The function has no React in it.
- **Hook + function pair** when both are needed: `useIsDesktop()` subscribes and re-renders on change; `getIsDesktop()` reads once, e.g. in a click handler. Write only the adapters the project uses.
- **A subscription to browser state** (window width, online, a media query) is a hook over `useSyncExternalStore(subscribe, getSnapshot)`, not `useEffect` + `useState` + `addEventListener`. `getSnapshot` returns a primitive (or the same reference): a new object on each call re-renders forever.

```ts
// src/lib/viewport/adapters/useIsDesktop.ts
import { useSyncExternalStore } from 'react';
import { subscribeToResize, getWidth } from '../core/windowSize';

const isDesktop = () => getWidth() >= DESKTOP_MIN_WIDTH;
export const getIsDesktop = isDesktop;
export const useIsDesktop = () => useSyncExternalStore(subscribeToResize, isDesktop);
```

## Who uses it

- **Presenters** use hook and function adapters for the environment: the screen size, online status, the user's location.
- **Tasks** use function adapters when the result is part of a use case (save the address the user confirmed).
- A call to **our own backend** still goes task → `api.*` (`sa-api-layer.md`), not through `lib/`.
- A lib module imports nothing of the app: no `~/App/*`, store, tasks, `~/api/*`, `~/storage/*`, Mantine or `react-router` (ESLint `deps-lib`, `deps-lib-core`, `deps-lib-adapters`).

## Imports

- From outside the module — **only through its index**: `import { useIsDesktop } from '~/lib/viewport'`. The `core/` and `adapters/` files are its internals (ESLint `import-paths`, message `libEntry`).
- Inside the module — relative paths (`../core/windowSize`), see `sa-imports.md`.

## Tests

In `__tests__/` of the module. Core is tested with a stubbed browser API or `fetch`; function adapters with a stubbed core; hook adapters with `renderHook`.

## Bad

```ts
window.addEventListener('resize', onResize);                 // in a presenter: use a lib adapter
import { useState } from 'react';                            // in core/: React belongs to adapters
import { toAddress } from '../adapters/toAddress';           // in core/: core never imports adapters
import { getWidth } from '~/lib/viewport/core/windowSize';   // from a feature: use '~/lib/viewport'
const city = answer.results[0].address_components[3];        // a raw maps answer parsed in a presenter
```

## Checklist

- Integration with something third-party? → a module in `src/lib/<module>/`.
- `index.ts` exports exactly what consumers use; nothing imports `core/` or `adapters/` from outside.
- `core/` has no React and no imports from `adapters/`; adapters do the converting and the React part.
- Browser-state subscriptions go through `useSyncExternalStore` with a primitive snapshot.
