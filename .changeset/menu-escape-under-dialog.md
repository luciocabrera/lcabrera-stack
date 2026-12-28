---
'@lcabrera/ui': patch
---

Escape in a dialog opened from the phone menu, such as a `SidePanel` that a `navigationFooter` button opens, closes only the dialog. The menu stays open and focus returns to the control that opened the dialog. With no dialog open, Escape still closes the menu.
