---
description: Simple Architecture — imports by tree branch: relative paths inside the own branch (up and down), the '~/' alias (= src/ or server/src/) only for shared code, never into a sibling branch; the API contract via '~types/'
paths:
  - "src/**/*.ts"
  - "src/**/*.tsx"
  - "server/**/*.ts"
---

# Imports: relative inside a branch, `~/` for shared code, never sideways

`~/` is an alias of the code root of each side:

- frontend: `~/` = `src/` (`tsconfig.app.json` → `paths`, `vite.config.ts` → `resolve.alias`, Vitest project `web`);
- backend: `~/` = `server/src/` (`server/tsconfig.json` → `paths`, resolved by `tsx` at runtime, Vitest project `server`);
- both: `~types/` = `types/`, the types both sides use (the API contract, `TaskResult`), imported with `import type` only.

Why `~` and not `@`: `@/App/…` looks like a scoped package (`@mantine/core`) at a glance. `~` reads as "home of this project" — familiar to anyone who used a UNIX shell.

## Branches

The code is a tree; a **branch** is one unit of it:

| File under | Its branch |
|---|---|
| `src/App/<Feature>/…` | `src/App/<Feature>` — a page or a feature (`Shop`, `LoginPage`, `AccountBar`) |
| `src/App/components/<C>/…` | `src/App/components/<C>` — each shared component is its own branch |
| `src/<dir>/…` | `src/<dir>` — the app-wide layers `api`, `storage`, `tasks`, `entities`, `lib`, `testUtils` |
| `server/src/<dir>/…` | `server/src/<dir>` — the server layers `routes`, `tasks`, `entities`, `tvmaze`, `lib` |
| a root file (`src/main.tsx`, `src/App/App.tsx`, `server/src/app.ts`) | its own folder: it composes the branches below it |

A test in `__tests__/` belongs to the folder it covers.

**Shared code** is what other branches may use: the app-wide layers (`src/api`, `src/storage`, `src/tasks`, `src/entities`, `src/lib`, `src/testUtils`), the shared components (`src/App/components/*`), every server layer, and `~types/`.

## The three cases

1. **Inside the own branch — a relative path**, down (`./`) and up (`../`): `./logic/usePresenter`, `../types`, `../../tasks/openPage`, `../entities/searchStore`.
2. **Shared code — `~/`**: `~/api/api`, `~/tasks/logOut`, `~/entities/session/sessionSlice`, `~/App/components/AddToCartButton/AddToCartButton`, `~/routes/authRoutes` (from `server/src/app.ts`). A lib module only through its index: `~/lib/viewport`, never `~/lib/viewport/core/…` (see `sa-lib.md`).
3. **A sibling branch — never.** `Shop` does not import from `LoginPage`. If two branches need the same code, move it up to a shared folder (`App/components/`, `src/tasks/`, `src/lib/`, …) and import it from there with `~/` (see `sa-reusable-components.md`).

Why:

- **A branch is self-contained**: rename or move `Shop/` and none of its files change — the internal paths are relative, the shared ones absolute.
- **The path says what it is**: `../entities/productsStore` is "this feature's", `~/entities/session/…` is "the app's".
- **No sideways coupling**: branches meet only in shared code, so deleting a branch deletes everything only it used.

ESLint: `simple-architecture-paths/import-paths` (`eslint/importPathsRule.js`) checks every `./`, `../` and `~/` import against the cases above and fixes the path form with `--fix` (case 3 has no autofix: move the code).

## Good

```ts
// src/App/Shop/ProductList/ProductCard/logic/usePresenter.ts
import type { Props } from '../types';                       // own component: relative
import { addToCart } from '../../../tasks/addToCart';        // a task of the Shop branch
import { selectIsInCart } from '~/entities/cart/cartSlice';  // the global store: shared
import type { Product } from '~types/api';

// src/App/Shop/logic/__tests__/usePresenter.test.ts
import { usePresenter } from '../usePresenter';               // the folder the test covers
import { makeProduct } from '~/testUtils/fixtures';           // app-wide test helpers

// server/src/tasks/addToCart.ts
import { addCartItem } from '~/entities/cart';               // another server layer: shared
import { loadCached } from './loadCached';                    // the same layer: relative
```

## Bad

```ts
import { addToCart } from '~/App/Shop/tasks/addToCart';     // inside the own branch via ~/ (use a relative path)
import { logOut } from '../../../../tasks/logOut';          // shared code via ../ (use ~/tasks/logOut)
import { getReturnPath } from '~/App/LoginPage/logic/getReturnPath'; // a sibling branch: move it to a shared folder
import type { Product } from '@/App/Shop/types';            // old alias
```
