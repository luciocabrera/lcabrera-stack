---
'@lcabrera/ui': patch
---

In the table settings drawer's column list, each row's pin and show switch is now named by its action followed by the column's label, such as "Pin Status" and "Show Status", so a screen reader can tell one row's switches from another's. Each switch's name is built with `aria-labelledby` from the switch's visible label and the row's column label, so a `tableSettings.pinColumn` or `tableSettings.showColumn` override still opens the name, and no translation entry was added. The visible text and layout are unchanged.
