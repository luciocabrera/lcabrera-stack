---
'@lcabrera/ui': minor
---

A `Form` `tab` node takes a `badge` on each tab, shown after its label and read with it as the tab's name, so a screen reader hears "English ready". The node also takes `selectedTab` and `onSelectedTabChange(label)`. The callback is called when the person picks a tab, and when a failed submit opens the tab holding the first invalid field, but not for a tab that is already open. `selectedTab` is taken only with `onSelectedTabChange`. With it set, the application decides which tab is open, and a failed submit asks it for the invalid field's tab, whose field takes the focus once the tab opens. Without it, the form keeps the open tab as before.
