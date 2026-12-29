---
'@lcabrera/ui': patch
---

The controls a `Table` draws itself no longer look like an edit of a form around it. Changing the view, the "Sort by" list above the cards or anything in the settings drawers does not call the form's `onChange` or `onInput`. A field you render in a cell still does. The list that `viewSwitchKey` adds has a visible "View" label beside it, where before the name was there only for a screen reader.
