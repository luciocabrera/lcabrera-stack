---
'@lcabrera/ui': minor
'@lcabrera/devkit': patch
---

The table body grid now packs its rows at the top (`align-content: start`). It has a fixed height, and while a server-rendered page was still being parsed, the rows received so far were stretched across that height and then jumped into place, which counted as layout shift.

`stylexCssHref` is now optional and deprecated on `AppDocument` and `createHandleRequest`. Link the app stylesheet from a route `links` descriptor with `precedence` instead. Without the href, production renders no second stylesheet link and sends no hand-built preload header. `createHandleRequest` now forwards the `Link` header React reports through `onHeaders`, which names a `precedence` stylesheet when the shell is still waiting on data.

A workspace `devkit` creates no longer ships an empty `stylex.css`: StyleX output lands in `index.css`, which `root.links.ts` links with `precedence: 'default'`.
