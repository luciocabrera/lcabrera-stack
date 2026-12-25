---
'@lcabrera/ui': minor
---

`ToggleSwitch` takes an optional `labelId`, set as the id of the element that renders its `label`, so the switch's `aria-labelledby` can name that label followed by other text. Left out, the label renders without an id as before.

In the table settings drawer's column list, each row's pin and show switch now uses it: the switch's name is its visible label followed by the column's label, such as "Pin Status" and "Show Status", so a screen reader can tell one row's switches from another's. The action word still comes from `tableSettings.pinColumn` and `tableSettings.showColumn`, so an override still opens the name, and no translation entry was added. The visible text and layout are unchanged.
