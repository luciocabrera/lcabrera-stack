---
'@lcabrera/ui': minor
---

`getNavigationItems` can return groups of links beside single links and buttons. A group is an item with `type: 'group'`, an `id`, a `label` and its `items`, and the expanded sidebar and the phone menu draw its label as a heading that folds and unfolds them. The reader's choice is saved per `id` in the global settings and is in the server's HTML. `isInitiallyOpen: false` starts a group folded, and `isCollapsible: false` makes the label a plain heading. The collapsed sidebar shows every link with a line between groups, and a group with no items renders nothing.

`NavbarItemConfig` now includes `NavbarGroupConfig`, so code that reads `to` or `onClick` from an item has to check `type` first. The new `NavbarControlConfig` is the union of a button and a link that `NavbarItemConfig` was before.
