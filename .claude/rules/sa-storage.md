---
description: Simple Architecture — the device storage (localStorage) is reached through a storage object `storage.<kind>.<method>()` in src/storage/, one module per kind of data with a private key; only tasks use it
paths:
  - "src/storage/**"
  - "src/**/tasks/**"
---

# Device storage: `storage.<kind>.<method>()`

What the app keeps on the device (the logged-in email, settings, drafts) is reached the same way as the server: through an object of our own. A task reads like the use case — `storage.session.read()` — and doesn't know about `localStorage`, keys or JSON.

```
src/storage/
  localStore.ts   # try/catch over localStorage: private mode or a full disk must not break the app
  session.ts      # const KEY = '…' (private) + export const session = { read, save, forget }
  storage.ts      # export const storage = { session, … }
```

- **One module per kind of data**, assembled in one object. Modern apps keep a lot on the device; a single file of keys doesn't scale.
- **The key is private**: it never leaves its module. Callers say *what* they keep, not *where*.
- **Methods are thin arrows** over `localStore`; values are serialized inside the module (strings, or JSON for objects).
- **Only tasks use it** (`restoreSession`, `logIn`, `logOut`), like the API object. Views and presenters never touch it (ESLint `deps-view`, `deps-presenter`); the storage imports nothing app-specific (`deps-storage`).

## Bad

```ts
localStorage.setItem('app.userEmail', email);        // in a task: use storage.session.save(email)
export const EMAIL_KEY = 'app.userEmail';            // the key leaks out of its module
const email = storage.session.read();                // in a presenter: call a task (restoreSession)
```
