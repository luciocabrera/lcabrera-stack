---
governs:
  - ui
---

# ADR-186 — The app shell restores its own scroll container by history entry, and reads `preventScrollReset` from the data router

**Status:** Accepted

## Context

`AppShell` renders the routed outlet inside `AppDotted`, which scrolls
(`overflowY: auto`). `AppBackground` clips the document, so the window does not
scroll under the shell. React Router's `ScrollRestoration` reads and writes
`window` only. It saves `window.scrollY` under the location key when a
navigation starts, and when one commits it restores the saved number on `POP`,
scrolls a `#hash` target into view, keeps the position when the navigation set
`preventScrollReset`, and otherwise calls `window.scrollTo(0, 0)`. None of that
reaches the shell's scroll container, so a new page opened at the offset the
previous page was left at.

Only the package knows which element scrolls, so the fix cannot be left to each
installing application. Three things had to be settled: where the saved
positions live, how the shell learns that a navigation asked to keep its
position, and what a navigation that changes only the search string does.

`preventScrollReset` is not exposed by any public hook. It is a field of the
router state, which `react-router` exports as `UNSAFE_DataRouterStateContext`.
The router also sets it for a mutation submission (`POST`, `PUT`, `PATCH`,
`DELETE`) whose action does not redirect.

## Options considered

1. **Hand the container to `ScrollRestoration`.** Rejected. Its options
   choose the key and the storage key; the element it scrolls is `window`,
   fixed in the source.
2. **A prop on `AppShell` or `RootComponent` that turns the reset off per
   route.** Rejected. An application already says "keep my position" with
   `preventScrollReset` on a `Link`, a `Form` or `navigate`, and a second
   spelling would have to be kept in step with the first. Every navigation that
   already opts out of the window reset would also have to opt out a second time.
3. **Read `preventScrollReset` from `UNSAFE_DataRouterStateContext`.** Chosen.
   It is the value `ScrollRestoration` reads, set by the same router call, so the
   container follows the window for every navigation kind without the
   application doing anything. The cost is an `UNSAFE_` export, below.
4. **Save the positions in `sessionStorage`, as `ScrollRestoration` does.**
   Rejected for now. It only matters after a full reload, which the issue puts
   out of scope, and it adds a `pagehide` handler and a storage key that would
   have to avoid the router's own.
5. **Save the offset when the next navigation commits.** Rejected. By the time
   the shell's layout effect or its cleanup runs, the new page's DOM is in place
   and the browser may already have clamped `scrollTop` to the new content's
   height, so the number read would be wrong.
6. **Reset on a search-only navigation, as `ScrollRestoration` does for the
   window.** Rejected. A filter or a sort written to the URL is a search-only
   navigation on the same page, and jumping to the top on each one loses the
   reader's place.

## Decision

`useContainerScrollRestoration` in `components/AppShell/` returns a ref and a
scroll handler that `AppShell` passes to `AppDotted`. The handler records the
container's `scrollTop` under the current `location.key` in a `Map` held in a
ref. A layout effect runs on the first render and whenever the location
changes. It decides with `planContainerScroll`, in this order:

1. The entry already shown keeps its offset: the first render, and a re-run
   whose location key has not changed.
2. On `POP`, an offset saved for the entry is restored.
3. A `#hash` that names an element in the document scrolls that element into
   view.
4. `preventScrollReset` from `UNSAFE_DataRouterStateContext` keeps the offset.
5. A change of the search string alone, on the same pathname, keeps the offset.
6. Anything else sets `scrollTop` to 0.

After applying the plan it records the resulting offset under the entry, so an
entry the reader never scrolled still restores to where it was shown. On the
first render that is the offset of the server-rendered page, which the reader
may have scrolled before hydration attached the scroll handler. The positions
are not persisted, so a reload starts at the top.

## Consequences

- An application gets the reset and the restore with no code, and its existing
  `preventScrollReset` flags apply to the container as they do to the window.
- `UNSAFE_DataRouterStateContext` is outside React Router's semver promise. A
  major that renames it fails `typecheck` and the `AppShell` scroll tests, which
  is where a reader of this record should look. If the context goes away with no
  public replacement, option 2 is the fallback.
- Under a declarative router (`<MemoryRouter>`, `<BrowserRouter>`) the context
  is `null`, so `preventScrollReset` and the submission rule do nothing there;
  the other rules still apply.
- The container now behaves differently from the window on a search-only
  navigation. In the shell the window does not scroll, so the two never
  disagree on screen.
- The map gains one entry per history entry visited in the session and is never
  pruned, which is also what `ScrollRestoration` does.
- A restored offset is set again each time elements are added, also after it was
  reached. Placeholder rows are often tall enough for it, and WebKit leaves the
  container at the top when the rows replace them. It ends when something else
  than the browser's clamping moves the container off the offset. A list that loads by pages is then at
  its end each time, so it loads the next page without knowing about the shell.
  The first key, pointer, touch or wheel event ends it, except a modifier
  alone or a shortcut, which would save a position halfway, and until then the saved
  offset is not overwritten by the clamped one. With more than a screen of
  content below the list, its end is out of view and the pages do not load.

- A table that scrolls in a box of its own is not the shell's container.
  [ADR-215](ADR-215-a-table-keeps-the-positions-of-its-own-box-in-memory-by-router.md)
  restores it, with the same `holdContainerOffset`.

## References

- Issue [#2066](https://github.com/luciocabrera/lcabrera-stack/issues/2066)
- React Router, `useScrollRestoration` in `lib/dom/lib.js`, and
  `completeNavigation` in `lib/router/router.js`
- [ADR-174](ADR-174-a-back-to-top-button-passes-its-scroll-behaviour-and-follows-the-document-scroller.md),
  which records that `BackToTopButton` follows the document, not this container
