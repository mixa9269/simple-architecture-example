---
description: Simple Architecture — the device storage (localStorage) is the lib module src/lib/storage/, reached as storage.<kind>.<method>(): core/localStore wraps localStorage, one adapter per kind of data with a private key; only tasks use it
paths:
  - "src/lib/storage/**"
  - "src/**/tasks/**"
---

# Device storage: `storage.<kind>.<method>()`

What the app keeps on the device (the logged-in user, settings, drafts) is reached the same way as the server: through an object of our own. A task reads like the use case — `storage.session.read()` — and doesn't know about `localStorage`, keys or JSON.

It is a lib module (see `sa-lib.md`):

```
src/lib/storage/
  core/localStore.ts    # try/catch over localStorage: private mode or a full disk must not break the app
  adapters/session.ts   # const KEY = '…' (private) + export const session = { read, save, forget }
  index.ts              # export const storage = { session, … }
```

- **One adapter per kind of data**, assembled in one object. Modern apps keep a lot on the device; a single file of keys doesn't scale.
- **The key is private**: it never leaves its adapter. Callers say *what* they keep, not *where*.
- **Methods are thin arrows** over `localStore`; values are serialized inside the adapter (strings, or JSON for objects).
- **Only tasks use it** (restoring, starting and ending the session), like the API object: `import { storage } from '~/lib/storage'`. Views, presenters and the store never touch it (ESLint `deps-view`, `deps-presenter`, `deps-entities`).

## Bad

```ts
localStorage.setItem('app.user', id);                // in a task: use storage.session.save(user)
export const USER_KEY = 'app.user';                  // the key leaks out of its adapter
const user = storage.session.read();                 // in a presenter: call a task (restoreSession)
```
