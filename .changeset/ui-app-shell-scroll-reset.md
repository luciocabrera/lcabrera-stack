---
'@lcabrera/ui': patch
---

`AppShell` now resets and restores the position of the area its routed content scrolls in, which `ScrollRestoration` does not reach because it scrolls only the window. A navigation to another pathname starts the page at the top, or at the element its `#hash` names. Back and forward return to the position each history entry had. A navigation that changes only the search string of the current pathname keeps the position, and so does one with `preventScrollReset` or a `POST`, `PUT`, `PATCH` or `DELETE` submission whose action does not redirect. Before, a new page opened at the offset the previous page was left at. Positions are kept in memory, so a full reload starts at the top.
