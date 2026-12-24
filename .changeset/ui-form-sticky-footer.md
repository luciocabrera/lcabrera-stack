---
'@lcabrera/ui': minor
---

In a browser that supports `scroll-state` container queries, `Form`'s footer now sticks to the bottom edge of the nearest scroll container, so its buttons stay in view while the top of a tall form is on screen and the fields scroll under them. While it is stuck the footer takes the theme's primary background; otherwise it has none. An application that capped the form's height only to keep the buttons visible can drop the cap where the query is supported. In a browser without the query, the footer stays after the last field, as before. In a container that already caps the form, such as a `Modal` body, nothing changes in any browser. Where the footer can stick, the root fields list isolates its stacking context, so a field's positioned content stays below the footer whatever its `z-index`. Tabbing to a field the footer covers scrolls that field to the middle. A tall form inside a scrolling `SidePanelBody` now keeps its buttons at the body's bottom edge.
