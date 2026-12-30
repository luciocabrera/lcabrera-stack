---
'@lcabrera/ui': minor
---

An app can list the fields of a table's cards with `cardFields`, beside `compactLayout='cards'`, on `Table`, `TableLayout` and `TableRouteView`. Each entry names a column with `columnKey`, or is a field of the app's own with an `id` and a `label`. `place` puts it on the title line, in the fields or over the full width, `label` changes the label in the card only, and `render` or `cell` gives it content that the wide table does not show. The array is the whole card, in its order: a column left out of it is not in the card, and in development a warning names it. The `actions` column needs no entry. Sorting, filters and row actions work as before, and a list without `cardFields` does not change. A table with a `renderLines` column does not read `cardFields`.
