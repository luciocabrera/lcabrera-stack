---
'@lcabrera/ui': minor
---

The `AppNavigation` header no longer shows the menu icon box beside the title. That box looked like a button but did nothing. With the navigation expanded, the header shows the title and the toggle. Collapsed, it shows only the toggle.

The toggle now uses two new icons, `PanelLeftCloseIcon` and `PanelLeftOpenIcon`, in place of `MinimizeIcon` and `MaximizeIcon`. Each draws a sidebar with a chevron pointing the way it will move. Both are exported from `@lcabrera/ui/components/Icons`.
