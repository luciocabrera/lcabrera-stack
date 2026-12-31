---
'@lcabrera/ui': minor
---

A `Table` shown as cards can sort by several columns: "Add another sort" adds a "Then by" line, and each line has its own direction and a × that removes it. On a table with a starting order the first line has a round arrow instead, which brings that order back. Choosing another column in "Sort by" now changes that line and keeps the others, also in a table with `initialSorting`. A table with `sortMode='single'` keeps one line. Changes made there no longer show the "saved" message, which covered the first card on a phone.

New texts in `table`: `addSort`, `removeSort`, `sortDirectionOf` and `sortThenBy`. They are in English until you translate them.
