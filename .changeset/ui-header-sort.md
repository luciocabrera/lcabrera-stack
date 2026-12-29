---
'@lcabrera/ui': minor
---

A `Table` header shows how its column is sorted, and sorts from its label.

- A sorted column has a sign after its label that points up or down. With the column menu on, every other sortable column has a neutral sign. `aria-sort` is unchanged, and the sign is hidden from a screen reader.
- With the column menu on, the label of a sortable column is a button. The first press sorts ascending, and the next one turns the direction. A press gives the same sort as the menu: in `sortMode='multiple'`, the default, it adds the column behind the ones already sorted, and in `sortMode='single'` it replaces the sort. The menu keeps its sort entries.
- With two or more sorted columns, a number beside each sign shows the column's place in the sort. A screen reader gets it as the description of the button. The translations have a new key, `table.sortPlace`. An app that types its texts as the complete `Translations` has to add it.
- `features={{ sortSign: false }}` leaves out the signs, the numbers and the room for them. It is on by default in every table, static and virtual.
- A sort from the label shows no "Table updated" message. The error for a table state that is too large to save still shows.
- With the column menu off there is no button and no neutral sign.

Three things to check when you upgrade:

- A sortable header now has one more button, named by the column's label. A test that finds a header's buttons by position, or a button by the name of a column, may need a change.
- The minimum width of a column with a sign is 16 pixels larger, also when the column sets `minWidth`, so the label at that width is as long as before. It never passes `maxWidth`: in a column whose `maxWidth` is less than 16 pixels above its minimum width, the sign takes the missing room from the label, which is then cut shorter than before. Raise `maxWidth`, or set `features={{ sortSign: false }}`. In the virtual layout, where a column starts at its minimum, the table gets wider.
- In the static layout the cells of a column with a sign have 16 pixels more inline padding, on the side away from their content, so the sign does not take its room from the label. The text in the cells keeps its distance to its edge, and cards are unchanged. A table that is stretched to fill its container has less spare width to share, so a label that was whole only because of it can be cut. `shouldFitLabel` keeps a label whole.
