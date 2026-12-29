---
'@lcabrera/ui': minor
---

A collapsed filter in the table settings drawer shows its condition beside the column's name, such as "Status: Cancelled" or "Price: Greater than € 100.00". Options of a static list are written with their labels, and days and amounts the way the column's cells write them. A long condition takes a second line. One that needs more is cut off on screen, and a tooltip always has the full text, and a screen reader reads all of it. Open filters and filters that are not valid look the same as before.

A cell of a `number` or `currency` column whose value is `NaN` is now empty. It showed the text "NaN" before. The `formatted` text a cell renderer receives is empty too, so a badge on such a value has no text.
