---
governs:
  - ui
---

# ADR-215 — A table keeps the positions of its own box in memory, by router

**Status:** Accepted

**Date:** 2026-12-30

**Issue:** [#2375](https://github.com/luciocabrera/lcabrera-stack/issues/2375)

**Relates to:** [ADR-186](ADR-186-the-app-shell-restores-its-own-scroll-container-by-history-entry.md), [ADR-160](ADR-160-a-static-table-may-fill-its-parent-and-scroll-under-its-header.md), [ADR-208](ADR-208-page-a-static-table-by-whatever-scrolls-around-it.md)

## Context

The virtual layout, and a static table with `shouldFillHeight`, scroll their rows in
a box of the table's own. Neither the router's `ScrollRestoration` nor the shell's
restoration of ADR-186 knows that box, so Back started it at the top.

The shell stays mounted while the reader moves between pages, and keeps its positions
in a ref. A table goes away with its page. Its positions have to live somewhere else,
and a table can stand in an app that uses no other part of the package.

One page can hold several tables, and two of them can be equal in every prop.

## Options considered

**Where the positions live**

1. **`sessionStorage`.** It survives a reload, which is not asked for, and needs a key
   that no other table or app on the origin uses. Rejected.
2. **The history entry's state.** Only the router writes that state, and writing to it
   is a navigation. Rejected.
3. **A provider.** Every app would have to mount one above its routes, and a table
   without it would keep today's behaviour with no sign of why. Rejected.
4. **A map in the module.** It works in every app. Two routers in one document share
   the key `default` for their first entry, so one would take the other's position.
   Rejected in this form.
5. **A map per router, in a `WeakMap` in the module.** Chosen.

**What names a table**

1. **`persistenceKey`.** Optional, and two tables may share one. Not enough alone.
2. **`useId`.** After a client navigation it comes from a counter, so the same table
   has another id on return. Rejected.
3. **A new prop.** A table without it would not be restored. Rejected.
4. **`persistenceKey` and the column keys, then the order on the page.** Chosen.

## Decision

`useTableScrollRestoration` runs for the virtual layout and for a static table with
`shouldFillHeight`. A layout effect opens a session for the box and the current
history entry.

- The positions hang on the router's `navigator`, read from
  `UNSAFE_NavigationContext`. Only an effect or an event reads or writes them, so a
  server render never does. Without a router there is no session, and nothing throws.
- A table is known by its `persistenceKey` and the keys of its declared columns. Equal
  tables count in document order, and two mounted tables never share a name.
- A saved position is applied once per visit to an entry. A visit is the router's
  location object, which is new after every navigation. So a table the page mounts
  again, say under a new `key` for a new filter, starts at the top.
- The rows can arrive after the placeholders, in a second box. A position saved while
  the first load runs therefore still counts for the box that follows it.
- `holdContainerOffset`, shared with the shell, sets the position again as rows come
  in. A table lets go on a pointer, touch or wheel event in its own box and on a key
  anywhere, so scrolling one table does not stop another.
- `useScrollResetAfterLoad` ends the hold and starts the box at the top. It skips the
  load that was already running when the position was restored.
- Nothing is saved while a new query loads: its placeholders can be shorter than the
  rows, and the browser's clamping would overwrite the position of the old query.
- The virtual layout passes the restored position to `useRestorableVirtualization` in the same
  commit. The scroll event comes a frame later, and the rows would be missing until
  then.

## Consequences

- An app gets this with no code. A reload starts at the top.
- Each history entry a table was shown on leaves one number in memory until the page
  is reloaded or the router goes away. Nothing prunes them.
  `ScrollRestoration` and the shell do the same.
- The box holds the last page that has arrived until the next one comes, so with a
  slow source the reader waits below the place they left.
- Two equal tables that mount one after the other, in an order that differs between
  visits, can swap positions. A `persistenceKey` of their own prevents it.
- A table whose declared columns change between two visits is another table, and starts
  at the top.
- A child route that opens over the table is an entry of its own. Back from it returns
  the table to where it was before the child opened.
- The position is an offset in pixels, not a row. Where the width differs on the next
  visit and changes the height of the rows, as between rows and cards, the same offset
  shows other rows.
- The sideways position is not kept.
- `UNSAFE_NavigationContext` and `UNSAFE_LocationContext` are outside React Router's
  semver promise, as is the context ADR-186 reads. The public hooks throw outside a
  router, and none gives an identity of the router that outlives a page. A major that
  renames them fails `typecheck`.
- A test that replaces the whole `react-router` module and renders a table has to keep
  these two exports and `useInRouterContext`.
