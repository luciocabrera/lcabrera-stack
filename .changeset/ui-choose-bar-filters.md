---
'@lcabrera/ui': minor
---

A reader can choose which filters stand in the bar above a table, and in what order.

- The tab "Filters" of the table settings has a new part with every filter that can stand in the bar: a switch for each, and a place in the order. The bar changes after Accept. "Reset Filter Bar" goes back to what the app declared.
- It is on for every table with `quickFilters` that shows its settings and has a `viewSwitchKey` or a `persistenceKey` to save the choice under. The bar starts as you declare it, with the first search box moved to the front if it was not there. `canChooseQuickFilters={false}` turns it off for a table and keeps your order, and `tableDefaults={{ canChooseQuickFilters: false }}` on `AppProviders` for every table of an app.
- The first search box always stays in the bar. `isAlwaysShown` on an entry of `quickFilters` keeps others in the bar too.
- A filter that leaves the bar while it is on keeps filtering, and gets a chip in the line under the bar.
- Every list a reader can order by dragging now has a button up and a button down on each row, so it works from a keyboard and on a touch screen: the columns, the sort, the groups, the aggregates and the tabs of the settings panel. On a touch screen its rows are 44 pixels high.

`TableRouteView` and `TableLayout` take `canChooseQuickFilters` too. The choice is saved in the global settings as `tableDisplay.quickFilters`. The new translations are `common.moveUp`, `common.moveDown`, `common.movedTo`, `tableSettings.filterBar`, `tableSettings.filterBarHint` and `tableSettings.filterBarReset`. An app that types its texts as the complete `Translations` has to add them.
