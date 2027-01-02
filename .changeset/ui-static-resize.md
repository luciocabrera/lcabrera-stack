---
'@lcabrera/ui': minor
---

Every column of a static `Table` with `features={{ resize: true }}` can be resized by what is on screen.

- The end of a column follows the pointer, also beside a `width: 'fill'` column. The first pull holds every column at the width it is drawn at.
- A column without a `minWidth` can be made as narrow as its heading, and no narrower.
- The handle of the last column no longer makes the table scroll sideways, and it stands before the settings button in the corner.
- The handles are reached with the Tab key in the static layout.
- `isStatic: true` with `isResizable: true` now shows a handle. Before, `isStatic` always won. Remove `isResizable` where you do not want one.
- "Reset Column Widths" in the column menu gives every column its first width back.
- `columnWidthsKey` keeps the widths of a table that holds its own rows after a reload, in a cookie of at most 2,000 characters for all tables.
- With `resize` on, a static table keeps the room of its sideways scroll bar, but not where it shows cards.

`commands.resetColumnWidths` is a new text to translate.
