---
'@lcabrera/ui': minor
---

The view and the sort signs of a `Table` are in the "Display" tab of its settings, and quick actions put them in a small menu.

- `viewSwitchKey` gives the reader the settings button instead of a "View" list. In a table without a title bar the button stands in the corner of the header row, not in a row of its own. With `features.settings` off, the settings hold only the "Display" tab.
- A reader can turn the sort signs in the headers off for one table. It is offered where the column menu is on and the table has a `viewSwitchKey`, or `features.settings` with a `persistenceKey`. The choice is saved in the global settings.
- `quickActions={['view', 'sortSigns']}` on a `Table` makes its settings button open a small menu with those choices and "All settings". `tableDefaults` on `AppProviders` does so for every table. A reader can turn them on or off for a table. They are off by default.
- Every menu of a `Table` now closes with a second press on its button, follows the button when the page scrolls, and closes when the focus leaves it.
- The content of every tab in the settings of a table or a column has the same space left and right, lines up with the buttons under it, and does not move when a scroll bar appears. In "Grouping" it touched the edge of the panel, and a long list pushed "Clear" and "Reset" out of view.
- A tab strip that scrolls no longer cuts the end off the tab you pick, under its arrow.
- `RadioOptionGroup` takes `layout='list'`, plain lines without a card around each option.

Four things to check when you upgrade:

- A table with `compactLayout='cards'` always shows cards under 30rem (480 pixels) of its own width, also with `viewMode='table'` or a saved "Table".
- The "Details" tab of the table settings is off. `features={{ details: true }}` turns it on.
- A test that picks a view has to open the settings, pick it in "Display" and press "Accept".
- The translations have seven new keys: `table.allSettings`, `table.sortSigns`, `table.sortSignsInCards`, `table.viewModeHints` with one text for each view, `tableSettings.quickActions`, `tableSettings.quickActionsShow` and `tableSettings.sortSigns`. An app that types its texts as the complete `Translations` has to add them.
