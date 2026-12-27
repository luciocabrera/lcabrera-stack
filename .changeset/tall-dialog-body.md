---
'@lcabrera/ui': patch
---

`Modal` and `ConfirmDialog` keep their title and footer in view when the content is taller than the dialog. Only the body scrolls, and it becomes a tab stop while it overflows, so the keyboard can scroll it too. Before, the whole dialog scrolled, and a `ConfirmDialog` with a long description opened with its title out of view.
