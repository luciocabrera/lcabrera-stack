---
'@lcabrera/ui': minor
---

In a browser that supports scroll-driven animations and `scroll-state` container queries, `Form`'s footer now sticks to the bottom edge of the nearest scroll container, so its buttons stay in view while the top of a tall form is on screen. The fields are cut off where the footer begins, and the footer paints no background, so the surface under the form shows through it unchanged, glass or not, in light and dark themes. An application that capped the form's height only to keep the buttons visible can drop the cap there. In other browsers, Firefox and Safari included, the footer stays after the last field, as before. In a container that already caps the form, such as a `Modal` body, nothing changes in any browser. Tabbing to a field the footer covers scrolls that field to the middle. A tall form inside a scrolling `SidePanelBody` now keeps its buttons at the body's bottom edge, over the panel's own glass.
