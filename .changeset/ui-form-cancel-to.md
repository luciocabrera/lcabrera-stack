---
'@lcabrera/ui': patch
---

`Form` follows `cancelTo` after it has mounted. Removing it takes the Cancel button away, adding it shows the button, and a new path is the one the button goes to. Before, the form kept the value it was first given.
