---
'@lcabrera/ui': minor
---

In a navigation collapsed to icons, Enter opens the focused link, and Tab stops once on each link. The tooltip around a `NavLink` took the key for itself and added a second stop with a button role. Escape now also closes the tooltip of a `NavLink` or `Button` that has the focus.

`Tooltip` takes `isChildInteractive`, for a child that is a component rendering a link, a button or a field.
