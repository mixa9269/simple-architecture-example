---
description: Simple Architecture — imports by tree branch: relative paths inside the own branch (up and down), the '~/' alias (= src/ or server/src/) only for shared code, never into a sibling branch; the API contract via '~types/'
paths:
  - "src/**/*.ts"
  - "src/**/*.tsx"
  - "server/**/*.ts"
---

# Imports: relative inside a branch, `~/` for shared code, never sideways

`~/` is an alias of the code root of each side:

- frontend: `~/` = `src/`;
- backend: `~/` = `server/src/`;
- both: `~types/` = `types/`, the types both sides use (the API contract, `TaskResult`), imported with `import type` only.

The alias is configured once for every tool that resolves imports: the TypeScript config, the bundler, the test runner, the server's runtime.

Why `~` and not `@`: `@/App/…` looks like a scoped package (`@scope/package`) at a glance. `~` reads as "home of this project" — familiar to anyone who used a UNIX shell.

## Branches

The code is a tree; a **branch** is one unit of it:

| File under | Its branch |
|---|---|
| `src/App/<X>/…` | `src/App/<X>` — a part of the app shell, mounted once (`CartButton`, `AppRoutes`) |
| `src/routes/<Page>/…` | `src/routes/<Page>` — each page (`Shop`, `LoginPage`) |
| `src/components/<C>/…` | `src/components/<C>` — each shared component |
| `src/features/<F>/…`, `src/flows/<F>/…` | each feature, each flow |
| `src/modules/<M>/<folder>/…` | the same as in `src/`: a domain module has the same folders (`modules/auth/routes/Login`) |
| `src/<dir>/…` | `src/<dir>` — the app-wide layers `api`, `tasks`, `entities`, `lib`, `testUtils` |
| `server/src/<dir>/…` | `server/src/<dir>` — the server layers `routes`, `tasks`, `entities`, `lib`, one folder per external API |
| a root file (`src/main.tsx`, `src/App/App.tsx`, `server/src/app.ts`) | its own folder: it composes the branches below it |

A test in `__tests__/` belongs to the folder it covers.

**Shared code** is what other branches may use: the app-wide layers (`src/api`, `src/tasks`, `src/entities`, `src/lib`, `src/testUtils`), the shared components (`src/components/*`), the features (through their `index`), the pages (for the routes component only), every server layer, and `~types/`.

## The three cases

1. **Inside the own branch — a relative path**, down (`./`) and up (`../`): `./logic/usePresenter`, `../types`, `../../tasks/openPage`, `../entities/searchStore`.
2. **Shared code — `~/`**: `~/api/api`, `~/tasks/logOut`, `~/entities/session/sessionSlice`, `~/components/AddToCartButton/AddToCartButton`, `~/routes/authRoutes` (from `server/src/app.ts`). A lib module or a feature only through its index: `~/lib/storage`, `~/features/alerts`, never `~/lib/storage/core/…` (see `sa-lib.md`, `sa-root-folders.md`). A page only from the routes component in `App/`: `~/routes/Shop/Shop`.
3. **A sibling branch — never.** `Shop` does not import from `LoginPage`. If two branches need the same code, move it up to a shared folder (`src/components/`, `src/tasks/`, `src/lib/`, …) and import it from there with `~/` (see `sa-reusable-components.md`).

Why:

- **A branch is self-contained**: rename or move `Shop/` and none of its files change — the internal paths are relative, the shared ones absolute.
- **The path says what it is**: `../entities/productsStore` is "this feature's", `~/entities/session/…` is "the app's".
- **No sideways coupling**: branches meet only in shared code, so deleting a branch deletes everything only it used.

ESLint: `simple-architecture-paths/import-paths` (`eslint/importPathsRule.js`) checks every `./`, `../` and `~/` import against the cases above and fixes the path form with `--fix` (case 3 has no autofix: move the code).

## Good

```ts
// src/routes/Shop/ProductList/ProductCard/logic/usePresenter.ts
import type { Props } from '../types';                       // own component: relative
import { addToCart } from '../../../tasks/addToCart';        // a task of the Shop branch
import { selectIsInCart } from '~/entities/cart/cartSlice';  // the global store: shared
import type { Product } from '~types/api';

// src/routes/Shop/logic/__tests__/usePresenter.test.ts
import { usePresenter } from '../usePresenter';               // the folder the test covers
import { makeProduct } from '~/testUtils/fixtures';           // app-wide test helpers

// server/src/tasks/addToCart.ts
import { addCartItem } from '~/entities/cart';               // another server layer: shared
import { loadCached } from './loadCached';                    // the same layer: relative
```

## Bad

```ts
import { addToCart } from '~/routes/Shop/tasks/addToCart';  // inside the own branch via ~/ (use a relative path)
import { logOut } from '../../../../tasks/logOut';          // shared code via ../ (use ~/tasks/logOut)
import { getReturnPath } from '~/routes/LoginPage/logic/utils/getReturnPath'; // another page: move it to a shared folder
import { Alerts } from '~/features/alerts/components/Alerts/Alerts'; // a feature's internals: use '~/features/alerts'
import type { Product } from '@/routes/Shop/types';         // old alias
```
