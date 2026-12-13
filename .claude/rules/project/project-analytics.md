---
description: This project's product analytics — a lib module with a fire-and-forget track(name, props) and an injected sender; events typed in the API contract; tasks track the outcomes of use cases, presenters the UI-only actions; page views from one render-nothing component; the session tasks set the identity
paths:
  - "src/**/*"
  - "server/src/**/*"
  - "types/**/*"
---

# Analytics: tracking what the users do

Analytics answers the product team's questions: what people search, where they give up, which design gets more clicks. It is an integration with a service (our own server or a third-party one), so it is a lib module (`sa-lib.md`): the app calls a small interface of its own and never knows how the events travel.

## The module

- **One call for everyone**: `track(name, props)`. Fire-and-forget: it never throws and is never awaited.
- **Batching lives in the core**: a framework-agnostic queue sends by time, by size and when the page is hidden, sends a failed batch again later, and caps its buffer.
- **The sender is injected.** A lib module doesn't import the API object (`deps-lib`), so a start-up task connects it with a function that calls a task over the API object and reports success. Moving to a third-party service touches that task only.
- **Identity is the module's state**, set by the session tasks (restore, log in, log out). Logging out tracks its event first and clears the user after, so the logout still belongs to them.

## Events

- **Typed in the contract** (`~types/…`) as a map `name → props`. `track` accepts only known names with their props; the page that shows the events maps over the same names, so a new event without a text is a type error.
- **Names are `object_verb` in the past tense** (`search_submitted`, `favorite_added`). Props carry what answers a product question (`total: 0` = nothing found), not whole objects.
- **No personal input** beyond the identity: no typed emails, no passwords.

## Who tracks what

| Where | What |
|---|---|
| **Tasks** | the outcome of a use case, where it is known: a result with its counts, a failure with its message, a change the server confirmed |
| **Presenters** | UI-only actions with no task behind them: a drawer opened, an outbound link clicked, a guest sent to log in, a step skipped |
| **One render-nothing component** near the root | page views: an effect on the path calls `track`. It observes the navigation and loads nothing; admin pages are skipped, so looking at the data doesn't change it |

Never in Views, entities, the API object or utils. An aborted request is not an outcome: track nothing for it.

## The server

The same layers as any data (`sa-backend.md`): a route parses the batch (`badRequest` for a malformed one), a task stores it grouped by user (a guest's events in one anonymous group) and keeps the newest N per user, an entity holds the events. Ordering and grouping are data rules, so the server answers sorted lists.

## Bad

```ts
useEffect(() => track('search_completed', …), [page]); // an outcome found by watching state: track it in the task
track('click', { data: show });                        // a vague name and a whole object
fetch('/api/analytics', …);                            // inside the lib module: inject the sender
```

## In this project

- The events are visible on an admin page at `/#/admin/analytics`, reachable by URL only (no link in the UI). Admin pages are not tracked.
- The server keeps the last 500 events per user in memory; guests share one anonymous group.
