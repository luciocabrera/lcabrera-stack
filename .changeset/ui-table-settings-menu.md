---
'@lcabrera/ui': minor
---

The settings button of a `Table` opens a small menu: the view, the sort signs and "All settings".

- `viewSwitchKey` gives the reader the settings button instead of a "View" list. In a table without a title bar the button stands in the corner of the header row, not in a row of its own.
- A reader can turn the sort signs in the headers off for one table. It is offered where the column menu is on and the table has a `viewSwitchKey` or a `persistenceKey`. The choice is saved in the global settings.
- A table with nothing to pick opens its full settings from the button, as before.
- Every menu of a `Table` now closes with a second press on its button, follows the button when the page scrolls, and closes when the focus leaves it.
- `RadioOptionGroup` takes `layout='list'`, plain lines without a card around each option.

Four things to check when you upgrade:

- A table with `compactLayout='cards'` always shows cards under 30rem (480 pixels) of its own width, also with `viewMode='table'` or a saved "Table".
- The "Details" tab of the table settings is off. `features={{ details: true }}` turns it on.
- A test that opens the full settings has to press "All settings" in the menu first, in a table that has something to pick.
- The translations have four new keys: `table.allSettings`, `table.sortSigns`, `table.sortSignsInCards` and `table.viewModeHints`, with one text for each view. An app that types its texts as the complete `Translations` has to add them.
