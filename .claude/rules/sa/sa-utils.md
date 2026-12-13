---
description: Simple Architecture — utils are small helpers (convert, transform, calculate, find) without business logic, React or side effects; pull out everything util-like even when it is used once; one function per verb-named file; logic/utils/ in the presenter layer, next to the task inside tasks, a lib module for a reusable set of one domain
paths:
  - "src/**/*"
  - "server/src/**/*"
---

# Utils: the bricks of every layer

A **util** is a small helper that makes code easier to write **and to read**: it converts, transforms, calculates or finds something. Utils are not a layer of their own: every layer uses them, the way a house is built of bricks.

- **No business logic.** What the user asks the app to do is a task (`sa-tasks-layer.md`).
- **No React, no hooks.** A `use*` hook is a presenter hook and lives in `logic/` (`sa-presenter-layer.md`).
- **No side effects, no integrations.** The store, the API object and the device storage stay with tasks; browser APIs and SDKs go to `lib/` (`sa-lib.md`). A util takes arguments and returns a value.
- **Small.** Usually one function. A bigger module, or one that integrates something, is a lib module.

## Pull it out, even if it is used once

We read code many times more often than we write it. A name like `findNextItem` tells the reader what happens without reading the body, so a presenter or a task reads like a table of contents, and a bug in "next" leads straight to the one function that matters.

```ts
// Before: every handler searches the array inline
const onNextClick = () => {
  const current = items.find((item) => item.time === selected.time && item.category === selected.category);
  const after = items.slice(items.indexOf(current) + 1);
  const next = after.find((item) => item.category === current.category);
  if (next) setSelected(next);
};

// After: the presenter says what happens; the details are one click away
const onNextClick = () => {
  const next = findNextItem(items, selected);
  if (next) setSelected(next);
};
const hasNext = hasNextItem(items, selected);
```

- **Everything util-like goes out**, even three lines and even when nothing else reuses it: ten such functions are thirty lines less to read each time someone opens the file.
- **A ternary chain becomes a named function**: `toFieldList(value)` instead of `Array.isArray(v) ? v.filter(…) : v ? [v] : []`.
- Side benefits: files stay under 120 lines (`sa-file-size-120.md`); pure functions are easy to test, even test-first (write the signature, then the test, then the body); a function that is already out is easy to reuse.

## Files and names

- **One function = one file**, named after the function. Names are **verbs**: `findNextItem.ts`, `hasPrevItem.ts`, `convertPrice.ts`, `buildRequestParams.ts`.
- **Several functions with one purpose may share a file** (single responsibility): reading and writing one URL parameter → `tabParam.ts` with `readTabParam` / `writeTabParam`. Such a file is named with a **noun** for what unites them.
- **Never `utils.ts`, `helpers.ts`, `common.ts`.** A name should say what the code is about, not which tool it is. A dump file has no single purpose: it collects unrelated imports, which leads to cycles (`sa-dependencies.md`), and nobody knows what in it is still used.

## Where they live

| Used by | Location |
|---|---|
| a presenter and its hooks | `logic/utils/` of the component (`logic/utils/findNextItem.ts`), tests in `logic/utils/__tests__/` |
| several components of one subtree | `utils/` next to the nearest common ancestor's `logic/`, like a shared `tasks/` folder (`sa-reusable-components.md`) |
| one task | the task's own file (non-exported arrow functions) while it fits 120 lines; then the task becomes a folder, `tasks/<task>/<task>.ts` plus one file per helper. No `utils/` folder inside `tasks/`: there are only a few files |
| the whole app | a single file at the top of `src/lib/` (`server/src/lib/` on the backend) |
| a reusable set of one domain (dates, prices, formatting) | a lib module named after the domain, `src/lib/<domain>/`, entered through its `index.ts` (`sa-lib.md`) |
| a lib module itself | its `core/` or `adapters/`; a `utils/` folder only inside a big module |

Hooks stay in `logic/`, pure functions go to `logic/utils/`: opening a component, you see its hooks next to `usePresenter.ts` and its helpers one folder down.

## Who imports them

- **The owner.** The presenter and hooks of the component use its `logic/utils/`; a task uses the helpers next to it.
- **A task never imports a component's `logic/utils/`**: display depends on tasks, not the other way round (ESLint `deps-tasks`). When a presenter and a task need the same helper, move it down into `lib/`.
- **A util depends only on types, other utils and lib functions.** No React, UI library, router, stores, `~/api/*`, tasks, `~/lib/storage`, hooks or Views (ESLint `deps-utils`). A type from a store (`import type { Status }`) is fine: it describes the data, it doesn't read it.

## Bad

```
logic/utils.ts                         # a dump of unrelated functions
logic/utils/useSelection.ts            # a hook: hooks live in logic/
tasks/utils/normalize.ts               # a utils/ folder inside tasks/
```

```ts
const label = a ? (b ? 'x' : c ? 'y' : 'z') : 'w';   // nested ternaries inline: name it
export const loadPrice = () => api.prices.get();     // a server call in a util: that is a task
export const formatDate = (d) => useMemo(…);         // React in a util
```

## Checklist

- Conversion, transformation, calculation or search inline in a presenter or task? → a named util.
- One function per file, verb name = file name (or a noun file for one purpose).
- Presenter utils in `logic/utils/`; task helpers next to the task; a domain set in `src/lib/<domain>/`.
- No React, no side effects, no store, API or storage inside.
