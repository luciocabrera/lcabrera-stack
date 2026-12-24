---
'@lcabrera/ui': minor
---

`Form`'s footer now sticks to the bottom edge of the nearest scroll container, so its buttons stay in view while the top of a tall form is on screen and the fields scroll under them. An application that capped the form's height only to keep the buttons visible can drop the cap. In a container that already caps the form, such as a `Modal` body, the footer stays where it was. While fields are under it the footer takes the theme's primary background; in a browser without `scroll-state` container queries it keeps that background all the time, which shows on a glass `Modal` or `SidePanel`. The root fields list now isolates its stacking context, so a field's positioned content stays below the footer whatever its `z-index`. Tabbing to a field the footer covers scrolls that field to the middle. A form inside a scrolling `SidePanelBody` now keeps its buttons at the body's bottom edge.
