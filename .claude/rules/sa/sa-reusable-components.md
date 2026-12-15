---
description: Simple Architecture — components/ folders contain only reusable components, used only below that folder in the tree
paths:
  - "src/**/*"
---

# `components/` = reusable only

A folder named `components/` is a marker: **everything inside is reused in more than one place**. Single-use components never go there (see `sa-component-tree.md`).

- **Global:** `src/components/` — reused across the whole app (`Chip`, `Pagination`, `Spinner`, `Modal`).
- **Local:** a `components/` folder may exist at any level of the tree. Its components are reusable **only below that level**.

Components inside `components/` follow the same folder structure (`Chip/Chip.tsx`, `types.ts`, `styles.module.css`, `logic/`).

## Import direction

A component may import from a `components/` folder that sits in one of its **ancestor** folders (or `src/components/`). Never import from a `components/` folder in a sibling or deeper branch — move the component up to the nearest common ancestor's `components/` instead.

The same holds for any code, not only components: branches never import each other, they meet only in shared code (see `sa-imports.md`, checked by ESLint `import-paths`).

## When to move a component into `components/`

1. It is used in a second place → move it to the `components/` of the nearest common ancestor of both users.
2. Its users later shrink back to one → move it back into that user's folder.

Benefit: deleting a subtree also deletes the reusable components only it used.

A component that comes with its own store and functions the whole app calls (alerts, widgets) is more than a reusable component: it is a feature in `src/features/` (`sa-root-folders.md`).

## The same idea for tasks

A task used by one component lives in its `logic/tasks/`. A task reused by several components goes to a `tasks/` folder of their nearest common ancestor (e.g. `Catalog/tasks/`, used only below it), or to the global `src/tasks/` when reused across the app (see `sa-tasks-layer.md`). A reusable component keeps its own tasks inside it: `components/AddToCartButton/logic/tasks/addToCart.ts` is used only by `AddToCartButton`, even though the button itself is used in two places.

## Good

```
src/
  components/
    Chip/                     # used by CategoryChips and ProductCard
    AddToCartButton/          # used by the Shop page and the Wishlist page
  routes/
    Wishlist/WishlistItem/
    Shop/
      components/
        ProductImage/         # used by ProductCard and ProductDetails, both below
      ProductList/ProductCard/
      ProductDetails/
```

## Bad

```
src/components/
  ShopHeader/                 # used only once — belongs in routes/Shop/
routes/Shop/ProductList/ProductCard/ProductCard.tsx
  → import { Chip } from '~/routes/Settings/components/Chip/Chip'  # sideways import
```
