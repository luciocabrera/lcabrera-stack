---
'@lcabrera/ui': minor
---

`Table`: every group now shows how many rows it covers after its name, "Ana (12)", as the grouping settings already said it did. A screen reader hears "12 rows", from `table.rowCount` in the translations. This also holds for subtotals and the grand total, in both layouts and on cards. The number is left out when the grouping has a "Count" calculation. A test that compares the whole text of a group's cell needs the new text.
