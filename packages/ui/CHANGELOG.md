# @lcabrera/ui

## 0.55.0

### Minor Changes

- c69adba: A `Table` shown as cards can sort by several columns: "Add another sort" adds a "Then by" line, and each line has its own direction and a × that removes it. On a table with a starting order the first line has a round arrow instead, which brings that order back. Choosing another column in "Sort by" now changes that line and keeps the others, also in a table with `initialSorting`. A table with `sortMode='single'` keeps one line. Changes made there no longer show the "saved" message, which covered the first card on a phone.

  New texts in `table`: `addSort`, `removeSort`, `sortDirectionOf` and `sortThenBy`. They are in English until you translate them.

- 620a5b9: A reader can choose which filters stand in the bar above a table, and in what order.

  - The tab "Filters" of the table settings has a new part with every filter that can stand in the bar: a switch for each, and a place in the order. The bar changes after Accept. "Reset Filter Bar" goes back to what the app declared.
  - It is on for every table with `quickFilters` that shows its settings and has a `viewSwitchKey` or a `persistenceKey` to save the choice under. The bar starts as you declare it, with the first search box moved to the front if it was not there. `canChooseQuickFilters={false}` turns it off for a table and keeps your order, and `tableDefaults={{ canChooseQuickFilters: false }}` on `AppProviders` for every table of an app.
  - The first search box always stays in the bar. `isAlwaysShown` on an entry of `quickFilters` keeps others in the bar too.
  - A filter that leaves the bar while it is on keeps filtering, and gets a chip in the line under the bar.
  - Every list a reader can order by dragging now has a button up and a button down on each row, so it works from a keyboard and on a touch screen: the columns, the sort, the groups, the aggregates and the tabs of the settings panel. On a touch screen its rows are 44 pixels high.

  `TableRouteView` and `TableLayout` take `canChooseQuickFilters` too. The choice is saved in the global settings as `tableDisplay.quickFilters`. The new translations are `common.moveUp`, `common.moveDown`, `common.movedTo`, `tableSettings.filterBar`, `tableSettings.filterBarHint` and `tableSettings.filterBarReset`. An app that types its texts as the complete `Translations` has to add them.

- e4060db: `emptyNotice` lets an app say why a table is empty when the app filtered the rows itself: `emptyNotice={{ title, message, actions }}` on `Table`, `TableLayout` and `TableRouteView`. The table stays on the page, so its header and a pinned settings panel no longer go away with the last row. It shows only while the table has no failed load and no active filter of its own. Without it nothing changes.
- 3040620: An action of a table's `emptySearch` can say which columns' filters it removes, with `clears: ['createdAt']`. When your actions name every other filter that is on, the table leaves out "Clear other filters", so a search that finds nothing no longer shows two buttons that do the same. An action without `clears` changes nothing.
- 2d4a34c: A table with `quickFilters` gets a line under the bar. It says how many rows are shown and has a chip for each active filter the bar has no control for, one for a sort the reader chose, and "Clear filters". Pressing a chip removes that filter, or brings back the order the table started with. Above cards a × beside "Sort by" clears the sort.

  `activeFilterChips` on `Table`, `TableLayout` and `TableRouteView` sets what the line names: `'hidden-in-bar'`, `'all'` or `'none'`. A table without `quickFilters` shows the line only when it is set.

  Two dates in the bar whose first day is later than the last one are marked, and the empty table says why it is empty.

  The new translations are `table.clearSort`, `table.datesReversed`, `table.moreFilters`, `table.shownRows`, `table.shownRowsShort` and `table.sortedBy`. An app that types its texts as the complete `Translations` has to add them.

- 378a74b: Content no longer moves or sits off centre because of a scroll bar. Tabs, forms, side panels, the navigation menu, the app shell and lists of options keep the bar's width free on both sides; `Agenda` and a `Table` that scrolls itself keep it on the right only. A `Form` with a fixed height keeps that room in the padding around it, so give its container at least 1.25rem of inline padding. New prop: `hasScrollRoom` on `SidePanelBody`, on by default; turn it off when the content scrolls itself.

  Where a scroll bar takes room, a `Table` can change to cards a little earlier. `compactBelow` and the 30rem of the view switch count the width inside the table's box. With `shouldFillHeight` that width is now always a bar smaller, not only while the bar shows, and everything in `AppShell` has a bar's width less on a page that scrolls, and twice that on one that does not. Nothing changes where bars lie over the content, as on phones.

  Pressing an empty part of a tab in a `Form` with a pinned footer no longer scrolls the page.

- 3fe97a9: Every column of a static `Table` with `features={{ resize: true }}` can be resized by what is on screen.

  - The end of a column follows the pointer, also beside a `width: 'fill'` column. The first pull holds every column at the width it is drawn at.
  - A column without a `minWidth` can be made as narrow as its heading, and no narrower.
  - The handle of the last column no longer makes the table scroll sideways, and it stands before the settings button in the corner.
  - The handles are reached with the Tab key in the static layout.
  - `isStatic: true` with `isResizable: true` now shows a handle. Before, `isStatic` always won. Remove `isResizable` where you do not want one.
  - "Reset Column Widths" in the column menu gives every column its first width back.
  - `columnWidthsKey` keeps the widths of a table that holds its own rows after a reload, in a cookie of at most 2,000 characters for all tables.
  - With `resize` on, a static table keeps the room of its sideways scroll bar, but not where it shows cards.

  `commands.resetColumnWidths` is a new text to translate.

- d7c7590: A reader can go back to the order a list opened in, the loader's `defaultSorting` or the `initialSorting` of a `Table`.

  - On such a list the sort chip above the rows, and the button beside "Sort by" above cards, have a round arrow that brings that order back. After the reader clears the sort the chip says "Not sorted" and still goes back. A list without a starting order keeps the × that clears the sort.
  - "Reset Sorting" and "Reset All Settings" in the table settings now go back to the starting order, after Accept. Before, they only undid what was not accepted yet, which Cancel does too. On a list without a starting order they work as before.
  - After going back, the address has no `sorting` parameter, and the next column the reader picks replaces the starting order again.
  - Choosing the direction a column is already sorted in, in the column menu or the column settings, now keeps the sort. "Clear Sorting" removes it.
  - In a virtual table without a search box, removing the last chip or clearing the filters gives the focus to the settings button. Before, it went to a cell, which could move out of view with its row.

  `createTableRouteLoader` returns the order as `metaState.startingSorting`. The new translations are `table.backToStartingSort` and `table.notSorted`. An app that types its texts as the complete `Translations` has to add them. `RestoreIcon` is new.

### Patch Changes

- 53f86ef: "Close drawer" (×) closes a pinned settings panel of a `Table`, of the table or of a column. It did nothing before. Choices that were not accepted are dropped, and the pin is kept, so the panel opens pinned the next time. The focus goes to the button that opens the panel. "Accept" and "Cancel" still leave a pinned panel open.
- 53f86ef: A static `Table` shown as cards no longer has an empty strip with a line above the first card on a phone. It was there in a table with a `viewSwitchKey` and without a title bar and "Sort by", where the settings button is hidden.
- 53f86ef: A settings panel of a `Table`, of the table or of a column, can be pinned only while the table is at least 46rem wide, which leaves its rows 20rem. In a narrower table a pinned panel covered the rows and its close button was cut off. There the panel now has no pin button and opens as an ordinary one, also when a pin is saved. The saved pin is kept, and applies again when the table is wide. The width that counts is the table's, not the window's.

  A pinned panel is also never drawn so wide that less than 20rem is left for the rows.

  In the static layout, the focus ring of a table with `shouldFillHeight` goes around the table and no longer around its pinned panel. A table without `shouldFillHeight` keeps its border around its rows when the pinned panel is taller.

  `SidePanelHeaderToolbar` shows no pin button when `onTogglePin` is left out.

- 53f86ef: The keyboard focus is no longer lost to the page around a settings panel of a `Table`, of the table or of a column. When the panel closes, the focus goes back to the button that opens it, also after the panel was pinned and unpinned. When a pinned panel leaves the table so narrow that it hides that button, the focus goes to "Unpin drawer". When the table gets too narrow for a pin while "Pin drawer" has the focus, it goes to "Close drawer". The focus stays where it is when something else that shows has it.
- 84180d6: The README says where to change a global setting or the language for a section since 0.34.0: in the root loader. The loader of a nested layout is not read for them when the root loader returns them, so an app that changed them in a layout has to move that code. In the root loader the change applies to the whole app, not to one section. It has an example with a default menu size.

  The note on `showErrors()` of a form's `ref` says that a field that passes keeps an error the server gave it.

- 88096ac: `Table`: in Chromium, the "Sorted by" chip shows at once after a reader switches a table with `activeFilterChips` from cards to the "Table" view. It stayed hidden until the window changed its size.
- 03edad5: On back and forward, a table that scrolls in its own box returns to the position it had. That is the virtual layout, and a static table with `shouldFillHeight`, as a table and as cards. A list that loads by pages moves down as its pages load, until the reader scrolls, touches the table or presses a key. Two tables on one page each keep their own position. A changed filter or sort still starts at the top in the virtual layout and in a static table with `onLoadMore`, and a full reload starts at the top. There is nothing to set.

## 0.54.0

### Minor Changes

- df4aa89: A `Table` that holds all its rows ignores accents in a text filter, so a search for `maria` finds `María`. This changes which rows "contains", "starts with", "ends with" and "does not contain" show in existing tables. "Equals" and "does not equal" still compare the exact text. Set `isAccentSensitive` on a column to keep the old search there.
- 7bd67b9: `FormPreview` takes the `ref` of the form behind it as `formRef`. After the preview closes with errors, the form shows its errors, opens the tab of the first one and focuses that field, as a failed submit does. The `ref` of a `Form` has `showErrors()` for the same without a preview.

  The color tokens `brandPrimaryText` and `brandPrimaryTextActive` now say that they color text on the page background, not text on a brand fill.

- dd22f0f: `TableGroupDetailsView` takes the props that `TableRouteView` takes, among them `cellRenderers`, `cellPalette`, `actions`, `features`, `quickFilters` and the card layout. Pass it the renderers of the grid, and a row shows the same cells in the grid and in the dialog of its group.
- 476a706: The `initialSorting` of a `Table` gives way to the first column a reader picks, by the same rules as `defaultSorting` of `createTableRouteLoader`.

  What an existing app sees, on a `Table` with `initialSorting` in `sortMode='multiple'`, the default:

  - The first column picked on a header, in the column menu or in that column's settings is the only sort, and the next picks are added behind it. Before, it was added behind `initialSorting` and only broke its ties, so the rows often did not move.
  - An `initialSorting` with several columns gives way as a whole. When the reader picks one of its own columns, only that column turns its direction and the others stay.
  - In the table settings, where the sorted columns are listed, the starting order stays when a column is changed or added.
  - A test that picks a column and expects the initial one to stay sorted needs the new order.

  The first render is the same as before: the header shows the starting order with its sign and `aria-sort`. A `Table` without `initialSorting`, `sortMode='single'` and clearing the sort do not change.

  There is no setting to keep the old behaviour. To have no starting order at all, leave `initialSorting` out and pass the rows already in the order you want. No header then shows how they are ordered.

- add3c2f: A grouped `Table` can have one header row: `measureHeadings: 'column'` in the table's `meta` heads a sum or count with the label of its column alone, also on cards and in the "Sort by" list. The two rows stay while a column shows two measures or the table has a column axis. Unset, nothing changes.
- e45f013: In a grouped static `Table`, a sum or count is as wide as its values and its heading instead of at least 200px, and never narrower than the `minWidth` of the column it measures; raise that `minWidth` for wider sums. A group column takes a number given as its `width`, where it was always 200px before. The heading of a sum or count is no longer cut there, also when its column sets `shouldFitLabel: false`. The virtual layout does not change.
- b7719ed: `ImagePositioner` and `PositionedImage` take a `shape`: `'arch'` rounds the two upper corners by half the frame's width, next to `'round'` and `'rectangle'`. The previews and the focus outline follow it. `isRound` keeps working and is the same as `'round'`.
- add3c2f: A grouped `Table` can leave out a subtotal with one group under it, which repeats that group's figures: `hasSingleRowSubtotals: false` in the table's `meta`, in both layouts and on cards. The grand total always stays and shares do not change. A table that starts folded now hides a row only under a folded group that has a row of its own. Unset, every subtotal shows.
- b7872cc: The view and the sort signs of a `Table` are in the "Display" tab of its settings, and quick actions put them in a small menu.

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

### Patch Changes

- 512a610: On the cards of a grouped static table, each measure says which column it measures, such as "Sum of Paid" instead of "Sum", in the words of `grouping.aggregateOf` and `aggregates` of the translations. The "Sort by" list above the cards uses the same names. The table's header is unchanged.
- 341ea4d: `Table`: what a reader enters in a quick filter before the page has hydrated is now applied. The text stayed in the box, but the rows were not filtered.

  When a script fills both dates of a range in one go, as a browser test does, the second one is now applied too. Until now it was shown but did not filter.

- a50a498: Placeholder text in text fields, number fields, text areas and filter inputs is easier to read. It now takes `textSecondary`, the color the placeholder of a select already has, and reaches 4.5:1 in the light and the dark theme. A theme that sets `textSecondary` sets the color of its placeholders too.
- e45f013: Resizing a column of a static `Table` starts from the width it is drawn at. It started from the stored width, so a column that had grown with its content first jumped narrower. In a grouped table, the group columns stay pinned after a resize.
- d48404d: A pinned settings panel stands beside the rows of a `Table` with `layout='static'`, as it does in the virtual layout. With `shouldFillHeight` it took the whole height and no row was left to see. Without `shouldFillHeight` it stood under the last row, and still does where the table is too narrow for both.
- Updated dependencies [b520696]
- Updated dependencies [df4aa89]
  - @lcabrera/utils@0.10.0
  - @lcabrera/api@0.7.4

## 0.53.0

### Minor Changes

- eee4508: An app can list the fields of a table's cards with `cardFields`, beside `compactLayout='cards'`, on `Table`, `TableLayout` and `TableRouteView`. Each entry names a column with `columnKey`, or is a field of the app's own with an `id` and a `label`. `place` puts it on the title line, in the fields or over the full width, `label` changes the label in the card only, and `render` or `cell` gives it content that the wide table does not show. The array is the whole card, in its order: a column left out of it is not in the card, and in development a warning names it. The `actions` column needs no entry. Sorting, filters and row actions work as before, and a list without `cardFields` does not change. A table with a `renderLines` column does not read `cardFields`.
- ac2d726: A table whose search finds nothing names the search and offers "Clear search". `Table`, `TableLayout` and `TableRouteView` take `emptySearch`, with a `message` and a list of `actions` of your own, such as one that searches in more rows. With other filters on, "Clear other filters" stands beside it, and a table that is empty because of its filters alone offers "Clear filters". The message stays in place until the next answer arrives. The focus moves to the search box when the buttons go away, or to the table when it has no search box.

  "Retry" now shows only after a load that failed. Before, it also showed under an empty result, where it loaded the same empty answer.

  The new translations are `table.clearFilters`, `table.clearOtherFilters`, `table.clearSearch`, `table.emptyFilters`, `table.emptyFiltersHint`, `table.emptySearch` and `table.emptySearchHint`. An app that types its texts as the complete `Translations` has to add them.

  The placeholder rows of a table with a primary key no longer share one React key while the table loads.

- 824d5ec: A `Table` that has all its rows now sorts rows with no value (`null` or `undefined`) last in both directions. Before, a descending sort put them first.

  What to check in an existing app: a table that is meant to open on the empty ones, such as drafts with no date, needs `emptyValues: 'first'` on that column, which puts them first in both directions. A test that reads the order of a descending sort may need the new order. Lists the server pages do not change: see `emptyValues` in `@lcabrera/server`.

- 0ae500a: A sum, average, minimum or maximum of a grouped `Table` is drawn as its column draws a value: through the column's `cell` renderer, with the column's `align`. The renderer gets the measure as `value`, a number on a `number` or `currency` column, and the group row as `row`; returning `undefined` keeps the plain value. A count stays a plain number. On a static table with `compactLayout='cards'`, measures of numbers now line up at the end of their column in the table view.
- a65682e: `quickFilters` of `Table`, `TableLayout` and `TableRouteView` draws more than a search box. A text column with `static` filter options and a yes/no column get a list that filters on one value at once. A date column gets a from and a to date. A list shows several values set in the table settings as the first one and a count, such as "Confirmed +1", and any other filter it cannot hold by its summary.

  A column of these kinds that was already in `quickFilters` drew nothing until now, and gets its control with this version.

  A search box no longer brings back an old text when Back returns to a filter it had shown before.

  The new translations are `table.dateFrom` and `table.dateTo`. An app that types its texts as the complete `Translations` has to add them.

- 2a44604: A column of a `Table` that sorts its rows in memory can say which value it sorts by: `sortValue` answers it from the row, for example the word shown for a code. The column's filter keeps reading the value under `key`. A list the server pages ignores it.
- 42acd66: The order set with `defaultSorting` in `createTableRouteLoader` gives way to the first column a reader picks.

  - Before, a picked column was added behind the starting order and only broke its ties, so the rows often did not move. Now a pick on a header, in the column menu or in that column's settings gives a sort by that column alone, and in `sortMode='multiple'` the next picks are added behind it.
  - A starting order with several columns gives way as a whole. When the reader picks one of its own columns, only that column turns its direction and the others stay.
  - In the table settings, where the sorted columns are listed, the starting order stays when a column is changed or added.
  - A sort in the URL is always the reader's own, also when it is the same as `defaultSorting`.
  - Accepting the settings without changing the sort no longer writes the starting order into the URL.
  - `metaState` from the loader has a new optional flag, `isDefaultSortingActive`.
  - A table without `defaultSorting` is unchanged, and so is clearing the sort.

  The docs of `maxWidth` now say that in a static table the sort sign can take its room from the label with any `maxWidth`.

- 45df3fe: `createTableRouteLoader` passes the route's `context` to `fetchPage` and `resolveLockedFilters`, beside the `request`. A source can read what your middleware set, such as the signed-in user, without parsing the request again. A source that reads only `request` needs no change. If your own code calls a `TableRouteSource`'s `fetchPage` directly, for example in a test, it now has to pass a `context` too.

### Patch Changes

- 16dc51f: After Back or Forward, `AppShell` returns to the saved position also in a list that loads its rows page by page. It moves down as the pages load again, and stops as soon as the reader scrolls or does something else. Before, the page stayed at the end of the first rows, far above the row the reader came from.
- 2e67370: Back returns to a row of the first page in WebKit when the loader is slow. `AppShell` keeps the restored position while rows replace their placeholders, until the reader acts or your code scrolls the page.
- 4c28a7a: `Form`: Cancel no longer asks "Discard changes?" when the form has `shouldAskBeforeLeaving={false}`. It leaves at once, like a link or the back button. If another form on the page does ask and has edits, the question about that form still comes.
- 30afac6: The button of `ImagePositioner` that centres the image again is an outline button, so it no longer looks as strong as a form's Submit. It is disabled while the image already is at `initialValue`, and keeps the keyboard focus when a press centres the image.
- c8aecb0: The keyboard can scroll a long `SidePanelBody`. While its content is taller than its room, the body is a tab stop with the role `group`, the panel's name and a focus ring. A body that fits adds no tab stop. The settings panels of the table, its columns and the charts now have their title as accessible name.
- a89b00c: A `StatusBadge` in a table cell has a thin edge in the colour of its text, in every tone. Before, only `neutral` had one, so a badge whose colour matched a striped row lost its shape.
- Updated dependencies [3b3ba66]
  - @lcabrera/utils@0.9.0
  - @lcabrera/api@0.7.3

## 0.52.0

### Minor Changes

- b42cd4e: A collapsed filter in the table settings drawer shows its condition beside the column's name, such as "Status: Cancelled" or "Price: Greater than € 100.00". Options of a static list are written with their labels, and days and amounts the way the column's cells write them. A long condition takes a second line. One that needs more is cut off on screen, and a tooltip always has the full text, and a screen reader reads all of it. Open filters and filters that are not valid look the same as before.

  A cell of a `number` or `currency` column whose value is `NaN` is now empty. It showed the text "NaN" before. The `formatted` text a cell renderer receives is empty too, so a badge on such a value has no text.

- e5bc145: A `Table` header shows how its column is sorted, and sorts from its label.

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

- a71b8f6: `ImagePositioner` moves and zooms an image inside a frame, round or of any proportions, by drag, two fingers, the arrow keys and a slider. It gives back `{ x, y, size }`, as fractions of the image, for a server to cut by. `PositionedImage` draws that part of the image. An app that types its texts as the complete `Translations` has to add the `imagePositioner` section.
- 85dd682: A table that loads its rows from the server page by page can now show them as cards. `TableRouteView` takes `layout`, `compactLayout`, `compactBelow`, `viewMode`, `viewSwitchKey`, `features` and `shouldFillHeight`, and `TableLayout` takes `shouldFillHeight`. A static table with an `onLoadMore` now loads its next page when the end of its rows comes near, in the page's own scroll or, with `shouldFillHeight`, in the table's. After a page that fails it stops and shows a "Retry" button. While a page loads it shows the new translation `table.loadingMore`. A static table with rows left to load now sets `aria-rowcount`, also without an `onLoadMore`. An app that types its texts as the complete `Translations` has to add the key.

  A `TableLayout` with `layout='static'` and no `shouldFillHeight` is now as tall as its rows. In a parent with a fixed height it was cut off at that height before.

  Tests in jsdom can import `createIntersectionObserverFake` from `@lcabrera/ui/utils/tests/createIntersectionObserverFake.util` to reach the end of a paged list by hand: `install()` it, then `trigger(true)`.

- d919ca2: A table can have a search box above its rows. `Table`, `TableLayout` and `TableRouteView` take `quickFilters`, a list of `{ columnKey, placeholder }`. Each text column in it gets a box labelled with the column's name, in the table and as cards. The box sets a "contains" filter on that column when typing pauses, so the settings drawer and the address show it too. The column may be hidden, and it may have the filter options that a loader's `filterOptions` adds. A search is one step in the browser history however often its text changes, and it shows no "Table updated" message. The new translations are `table.quickFilters` and `table.rowCount`. An app that types its texts as the complete `Translations` has to add them.

  A settings drawer that stays open now follows a filter changed outside it, for every column whose filter was not edited in the drawer.

  A page of rows that arrives after the filter or the sort has changed is now dropped. Before, it could replace the new rows with old ones.

  A change to a table made while the rows of an earlier change still load, such as a filter right after a sort, no longer drops the earlier one from the address.

- 8459787: An app can declare what can be done with a row of a `Table`: `rowActions` on the `actions` column answers a list of actions, each with a label and a handler or an address, and optionally an icon, a reason why it is unavailable, `isDanger` and `isHidden`. One visible action shows as a button, two or more in the ⋮ menu, together with the items of `crud`. On a card, the menu is in the title row and a single button is under the fields. In the static layout the column grows to fit the button; in the virtual layout, give it a `width`.

  The ⋮ button of each row is now named after its row, as `Row actions: <row>`, from the column that heads the card or from `rowLabel`. A test that looks for the exact name `Row actions` needs the new name. The translations have a new key, `table.rowActionsFor`.

  Opening a row menu moves the focus to its first item, the arrow keys move between the items, and closing it gives the focus back to its button.

  A table menu, of a column or of a row, now opens upwards when the window has no room below it, and a short table no longer pushes it over its own button.

  `Tooltip` takes `customStylex` for its box, and on a touch screen the items of a column menu are 44px high.

- fa639a0: A `Tag` is as wide as its label. Before, tags in a flex row grew to fill it, so a row of read-only labels had uneven widths. `Tag` also takes `customStylex`, applied after its own styles: pass `flexGrow: 1` where you want the old growing tags. The chips in a `VirtualSelect` still share its width.

### Patch Changes

- 8cd15a0: A control in a `Table` that takes the keyboard focus is no longer hidden under a pinned column. The rows scroll sideways until it and its focus ring show, in the static and the virtual layout. Header and body cells of a pinned column carry `data-pin-side`, with `left` or `right`.
- 8e12935: The README has a section on `rowActions` and `rowLabel`, with the way to use them on a route whose columns come from a loader.

## 0.51.0

### Minor Changes

- d2a269b: The column picker under "Add Filter" in a table's settings marks a column that already has a filter with the new translation `filters.columnFiltered`. It was fixed English before, so a table in another language showed a mixed label. The default still reads `Name ⚠️ (filtered)`. An app that types its texts as the complete `Translations` has to add the key.

## 0.50.0

### Minor Changes

- 52d1c93: After a save that redirects back to the same page, a `Form` in `edit` mode shows the `initialValues` the loader then gives, and starts from them. Before, it kept the sent text until the app called `reset` or gave it another `key`, so a value the server changed on the way in did not show, and the form still counted as unsaved. A field edited while the save was on its way keeps its text. A form whose action returns a result keeps the typed text as before: call `reset(values)` when that save worked.

### Patch Changes

- ce8b4fc: The controls a `Table` draws itself no longer look like an edit of a form around it. Changing the view, the "Sort by" list above the cards or anything in the settings drawers does not call the form's `onChange` or `onInput`. A field you render in a cell still does. The list that `viewSwitchKey` adds has a visible "View" label beside it, where before the name was there only for a screen reader.

## 0.49.0

### Minor Changes

- d58e46c: A `Form` field with `disabled: true` looks disabled: its text, border and fill are muted, in both themes, for every field type. Before, only the mouse cursor told it apart, so nothing did on a touch screen. The chosen option of a disabled `radio` or `color` field keeps its dot. `TextInput`, `Textarea` and `Select` look the same when `disabled`, and `view` mode is unchanged. A theme sets the look with the color tokens `disabled`, `disabledText` and `textTertiary`.

  A disabled `select` field no longer shows the shimmer of a loading one, and a disabled multi select no longer offers the buttons that take its values off, which still worked. The same goes for a `VirtualSelect` with `isDisabled`.

- 109f926: - A static `Table` with `compactLayout='cards'` takes `viewMode`: `'adaptive'` (the default, as before), `'table'` or `'cards'`.
  - It also takes `viewSwitchKey`, a fixed name for the table. With it the reader gets a "View" list to pick one of the three. The choice is saved under that name in the global settings cookie, so the server renders it on the next visit.
  - New texts: `table.viewMode` and `table.viewModes`. An app that translates the package should add them.

### Patch Changes

- d845890: - The buttons of a `ConfirmDialog`, a `Form` footer and every other `ActionButtons` row show their whole label. They share the row as before, and go under each other when a label does not fit. A button with an icon still shortens its label.
  - A `Modal`, `ConfirmDialog` or `SidePanel` that is removed while it is open gives the focus back to the control that opened it. `onClose` is not called for that.
  - jsdom has no `dialog.close()`. A test that stubs it has to unmount before it takes the stub away, since an open dialog now calls it when it is removed.
- c44f5b1: With edits in the forms of two tabs, a form's Cancel asks "Discard changes?" once, as a link does. Before, it asked a second time after "Discard Changes". Discarding there discards the changes in every tab.

## 0.48.0

### Minor Changes

- b24f5b6: `Agenda` can show that events belong together, and shows more of a long label.

  - An event takes an optional `groupId`. Events with the same one, such as one visit with two professionals, get a ring together while either is hovered or focused, and each one's accessible name and tooltip end with "part 1 of 2". An app in another language sets the new `part` text of the `agenda` translations.
  - An event's label takes as many lines as its block has room for above the times, instead of always one. It still ends in an ellipsis when it needs more.

  **What to check when you upgrade:** an object typed as the whole `Translations` needs `agenda.part` to pass the type check, also in an app that does not use `groupId`. One typed as `TranslationOverrides`, as in the README, needs nothing: a text it leaves out is in English.

- f8afc33: - A `Button` with `isBusy` keeps the focus. It takes `aria-disabled` instead of `disabled`, and ignores a press and Enter, so a busy submit button does not send its form. A test that looks for `disabled` on a busy button has to look for `aria-disabled`. The buttons of a `Form` do the same while it is sent.
  - `useConfirmedAction` also gives `formProps`, for a form that asks however it is sent, and `isReady`, to disable the form's other submit buttons until it can ask.
  - The button of `useConfirmedAction` that asks and submits is `disabled` until the page has hydrated. Before, Enter in a form with one text field sent it without a question in that time.
  - Two icons join the set: `PaidIcon` and `WalkInIcon`.

### Patch Changes

- 9e55b96: In Firefox, the details of an `Agenda` event open beside its block when the block was scrolled into view. Before, they opened away from it, by the distance the grid was scrolled. A popover whose block scrolls out of view leaves the viewport with it in Firefox; other browsers keep it at the edge.
- e6bd8ce: A `Form` with unsaved changes in a closed tab of `Tabs` asks "Discard changes?" before a navigation or a reload loses them. The question that came with 0.47.0 missed it: it was asked only while the form's own tab was open. Several forms in the tabs of one page ask one question together.

  A `currency` field that starts empty and is typed in and emptied again no longer counts as a change, as a `number` field already did not.

## 0.47.0

### Minor Changes

- 6d251f9: `Form` asks "Discard changes?" before a link, the back button or any other navigation to another pathname loses unsaved changes, and the browser asks before a reload or a closed tab does. Until now only its own Cancel asked. A value typed and put back as it was does not count, nor does a change of search params. The form's own submit is never asked about, also when its action redirects to another site.

  **What to check when you upgrade**

  - A form with `cancelTo` asks from now on; one without does not. `shouldAskBeforeLeaving` sets it either way. A login or search form that has `cancelTo` probably needs `shouldAskBeforeLeaving={false}`.
  - React Router asks one blocker at a time, the last one registered. Where you have your own `useBlocker` around a form with `cancelTo`, remove it, or set the prop to false.
  - A form that saves and stays on the page needs `reset(values)` on its `ref` after the save. It then counts as unchanged and does not ask.

  `Modal` stays open until `isOpen` is false. Escape used to close it before `onClose` ran, so a question asked in `onClose` had nothing behind it. A `Modal` whose `onClose` does not set `isOpen` to false no longer closes on Escape. `onClose` is a request to close: it is no longer called a second time after the application itself sets `isOpen` to false. If you used it to learn that the modal had closed, do that work where you set `isOpen`.

## 0.46.1

### Patch Changes

- 291f239: The README says that the React Compiler skips this package in your application
  unless your build turns it on, how to turn it on, and when it is worth it: in an
  application built around the virtual table.
- da29187: Escape in a dialog opened from the phone menu, such as a `SidePanel` that a `navigationFooter` button opens, closes only the dialog. The menu stays open and focus returns to the control that opened the dialog. With no dialog open, Escape still closes the menu.
- ffa1314: - A `VirtualSelect` at the very end of a scrolling container stays open when opened. Its field no longer gets a pixel shorter as the list opens below it, and a scroll of a pixel no longer closes the list. Scrolling the field away still does.
  - The search of a `VirtualSelect` is empty each time its list opens. The text used to stay after the list closed.
- c33b7ce: The Vite example in the README works on the development server too. It gives
  Vite's dependency scan this package's own files in `optimizeDeps.entries`.
  Without them the CommonJS packages the components import reached the browser as
  they are, and the page stayed empty.
- @lcabrera/api@0.7.2
  - @lcabrera/utils@0.8.1

## 0.46.0

### Minor Changes

- 1b55891: A tab of a `Form` takes a `notice`: any content, drawn first in the tab's panel, before the fields and without a card. The row of tabs stays where it is when the notice comes or goes. A tab may have a notice and no fields.
- b41f268: An option of a `select` field, and of `VirtualSelect`, takes an `avatar` with an optional `color`, `src`, `srcSet` and `sizes`. It is drawn before the label in the list and, in a single select, in the field once chosen. The initials come from the label, which stays the option's name. The `avatar` of an `Agenda` resource takes a `name` for its initials, for a label that says more than the name.
- a81bb23: - The footer of `FormPreview` puts its primary button first, then the other save choices, and keep editing last. A `Form`'s footer starts with its primary button too. A test that finds these buttons by position has to follow the new order. The last entry of `saveChoices` is still the primary one.
  - A `NavLink` in a button variant centres its text, as a `Button` does. A list of such links that should start at the edge, outside `Navbar`, needs `textAlign: 'start'` in `customStylex`.
  - The circle of a radio option is level with the first line of its label, whatever line height the page has.

### Patch Changes

- 75f87d1: A `StatusBadge` in a table cell fits the default row height, with space above and below it, and its `neutral` tone has an edge in the colour of its text, so it shows on every row background. A badge outside a table looks as before.

## 0.45.0

### Minor Changes

- 51c54ce: `compactBelow='56rem'` is a new width between `'48rem'` and `'64rem'`: a static `Table` with `compactLayout='cards'` is a table from 896px and shows cards below that. It suits a list of six to eight columns beside an open side menu in a 1280px window.
- 33007c3: `renderLinesFooter` on a static `Table` draws content under the lines of a row, such as a button that shows more of them. It is as wide as the columns with `renderLines`, or as the card, and a control in it keeps the focus when lines come or go.
- 8bb8a41: A row of a static `Table` can hold several lines. Give a column `renderLines`, which returns the column's value for each line of a row: `renderLines: (row) => row.changes.map(({ after }) => after)`. The columns without it span the lines. Each row is then its own `<tbody>` with a `<tr>` per line, and with `compactLayout='cards'` a row and all its lines are one card, where `compact: 'title'` on a column with `renderLines` heads each line.

  `verticalAlign='top'` lines the cells of a static row up on their first line of text instead of centring them. A table with `renderLines` always does this.

  A table that uses neither keeps its markup.

## 0.44.0

### Minor Changes

- e22de05: New `Avatar`: a round picture of a person, or their initials when there is no picture or it fails to load, also before hydration. Pass a `color` as `#rrggbb` and the initials turn black or white to be read on it. `isDecorative` hides it from assistive technology beside a written name. An `Agenda` resource takes an optional `avatar` and draws it beside its name in the column headings, in place of the colour marker; a resource without one is drawn as before.
- df9e7c8: `Form` has a new field type, `color`: a palette you pass in as named choices with a swatch, posted as `#rrggbb`. It offers no colour unless the field is required, keeps a saved value that is not in the palette, and previews text on the chosen colour. `hasCustomColor` adds the browser's own colour chooser. The options of a `radio` field take a `description` too, and `createFieldBuilders` gives a `colorField`. An application with its own translations can add `anotherColor`, `noColor` and `ownColor` to its `form` section; without them the English texts are used. One that writes a complete `Translations` object fails its type check until it adds them.

### Patch Changes

- 8b8485a: Two styles had a value browsers drop. A loading placeholder, such as the one over a table cell, a button or a select option, now has its background: the hover colour at half strength, behind the moving highlight. The resize handles of a table column and of a `SidePanel` now have their place in the stacking order, one above a sticky element.
- 0280d7b: `toSameDateText` writes two days of one month in day-first English as `18–24 January 2027`, without spaces around the dash, whichever way the engine spells it. The title of an `Agenda` week inside one month therefore no longer differs between the server and WebKit, which made React report a hydration mismatch and draw the page again.
- 5cbf78e: A controlled input drawn by a column's `render` keeps its caret. Typing in the middle of a text in a `Table` cell used to move the caret to the end after the first character, because the cell got the new rows and the column's new `render` one render late. Both now reach the cell in the same render as the application's own state.
- Updated dependencies [0280d7b]
  - @lcabrera/utils@0.8.1
  - @lcabrera/api@0.7.2

## 0.43.0

### Minor Changes

- ad68d8e: The headers of a grouped table with a date column on its column axis now follow the `format.date` of that column: its `timeZone`, `locale`, `preset` and `timeStyle`. They used the default format in the zone of the runtime before, so a header could show another day than a cell of the same column, and another day on the server than in the browser. A column without those options keeps its headers.
- 89c0eb7: A day without a time, such as `2026-01-01`, now shows as that day in every time zone. `formatDate` read it as midnight UTC and wrote it in the zone of the runtime, so a reader west of UTC saw the day before in a `Table` date cell and in a `Form` in view mode. `timeZone` no longer moves such a day and `timeStyle` adds no time to it, so `timeZone: 'UTC'` on a column only for this can go. Values with a time are written as before, and so is a `Date` object, which some database drivers give for a `date` column: it is a moment, so the zone still applies. `@lcabrera/utils` also exports `isDayWithoutTime`, which tells such a value from one with a time.
- e8beb03: An English date that starts with a weekday is now written the same way on the server and in every browser. Safari's engine places the comma after the weekday differently from Node, so an `Agenda` in `en-GB` did not hydrate there and was drawn again on every load. Such dates now have no comma after the weekday when the day comes first: `Monday 28 December 2026`, `Mon 28 Dec`. `en-US` and other languages keep their text. `formatDate` with the `full` preset and the label of a `Table` group by day follow the same rule, and the new `toSameDateText` in `@lcabrera/utils` applies it to the parts of a date you format yourself (`formatToParts` or `formatRangeToParts`).
- 7f2ca88: A static `Table` can show its rows as cards while it is narrow. Set
  `compactLayout='cards'` with `layout='static'`, and each row becomes a card when
  the table's own width is under 40rem, or under the `compactBelow` you set
  (`'40rem'`, `'48rem'` or `'64rem'`). `compact` on a column puts its value on the
  card's first line (`'title'`), on a line of its own with its label (`'field'`,
  the default), on the card's whole width under the fields (`'full'`) or leaves it
  out (`'hidden'`). A field with no value is left out of its card. With `features={{ columnMenu: true }}`
  a "Sort by" list and a direction button stand above the cards. A table without
  `compactLayout` renders as before.

  `TableLayout` now takes `layout`, `features`, `compactLayout` and `compactBelow`, as `Table` does.

  The `table` texts have two new keys, `sortBy`, a string, and
  `sortDirection`, a function that takes the direction's text and returns the name
  of the direction button: `(direction) => string`. An application
  that writes a complete `Translations` object fails its type check until it adds
  them.

### Patch Changes

- 42f1c88: A `Form` with tabs now has the fields of its closed tabs in the server's HTML and in its first render. Before, React rendered them once the browser was idle, so a form submitted early posted only the open tab's fields: required ones came back as empty, and optional ones could be stored as empty.
- 0ad19bf: Forward Tab now visits a `Table`'s header controls (sort, column menu) before its rows, and Shift+Tab from after the table enters the rows first. Before, Tab went from the control before the table straight to the first cell, and from a header control past every row. In the virtual layout the grid's entry tab stop is now its first drawn cell; an empty grid keeps it on the `<table>`.
- 60621ad: A tab chosen in a `Tabs` with `searchParam` while the page reloads after a form submission, or after `revalidate()`, no longer leaves the old data on the page. The tab opens as before, and `Tabs` then starts the reload again. This covers `Form`, `useFetcher` and `useSubmit`. A tab change with nothing else running still runs no loader on a route with `shouldRevalidateTabChange`.

  A tab chosen while the action of a `Form` or `useSubmit` still runs no longer cancels it. The tab opens at once, and the URL gets it when the action and its reload are done. The choice is dropped when the action throws, so the error boundary shows, when it redirects to another page, or when a link or Back takes the reader elsewhere first. For a `useFetcher` form nothing changes here: the tab goes to the URL at once, and React Router then ignores a redirect from its action.

  The 0.42.0 notes advised leaving `shouldRevalidateTabChange` out of every route whose data a form on the page saves. A tab chosen in the strip no longer needs that. A `Link` or Back that changes only the tab during a save or its reload still cancels it, and with the helper the page then keeps the old data. Keep the helper off the routes of a page with such links.

- Updated dependencies [89c0eb7]
- Updated dependencies [e8beb03]
  - @lcabrera/utils@0.8.0
  - @lcabrera/api@0.7.1

## 0.42.0

### Minor Changes

- ef7de98: A `Form` in `edit` mode can be submitted before the page has hydrated, and with JavaScript off. Its submit button arrived disabled in the server markup; now it is disabled for an unchanged form only after hydration. An action can therefore receive an edit in which no value changed.
- 97c7058: One setting can now decide which actions ask for confirmation. Pass it to `ConfirmationProvider`: actions of kind `everyday` and `message` ask unless the setting switches them off, and `always` cannot be switched off. `useConfirmedAction` gives the props of a button and its `ConfirmDialog`, including a button that submits a form with a name and value. `Form` takes `toConfirmation`, which gets the values after validation and returns the question to ask before the form is sent. Nothing changes for an application that uses none of these.
- 54af2c9: A `Tabs` without `label` is now named "Sections" for a screen reader, not "Settings tabs". The same goes for the tabs of a `Form` and of `JsonExplorer`, which take no name of their own. The table settings, the column settings and the Settings page keep "Settings tabs". The name is the new `common.sections` translation.

  An app whose translations satisfy the complete `Translations` type must add `common.sections` to them, or its typecheck fails. An app that passes partial overrides gets the English default until it adds the text. An app that changed `common.settingsTabs` to name its own strips must now set `common.sections`, or pass `label`. A test that finds an unlabelled strip by the name "Settings tabs" must look for "Sections".

- 54af2c9: `Tabs` takes `searchParam`, the name of a URL search parameter that keeps the open tab, so a reload or a shared link opens the same tab. A choice replaces the history entry and keeps the scroll position, `location.state` and the other parameters. It removes the hash, which would make React Router scroll to the element it names. While loaders are running, the last choice wins. Choosing the default tab removes the parameter, and a missing or unknown value opens the default. It needs React Router, and passing it together with `selectedTab` is a type error. Without `searchParam`, `Tabs` still uses no router.

  `shouldRevalidateTabChange`, from `@lcabrera/ui/routing/shared/shouldRevalidateTabChange.util`, returns `false` from a route's `shouldRevalidate` when only that parameter changed, whatever happened to the hash, and `defaultShouldRevalidate` otherwise. Export it from every matched route with a loader, the parents and `root` included, because React Router asks each one separately. On a page with a form that saves, leave it out of every matched route whose data the save changes: a tab chosen while the page reloads after the save cancels that load, and the old data stays on screen.

### Patch Changes

- 574f429: `Modal` and `ConfirmDialog` keep their title and footer in view when the content is taller than the dialog. Only the body scrolls, and it becomes a tab stop while it overflows, so the keyboard can scroll it too. Before, the whole dialog scrolled, and a `ConfirmDialog` with a long description opened with its title out of view.
- 97c7058: A long word in the `note` of an `ActivityList` change now wraps instead of running past the edge of a narrow list.

## 0.41.0

### Minor Changes

- de18cba: `ActivityList` draws a history of changes from the entries you pass: who, when, what, an optional badge and action, and per change an old and a new value, one value, or a note when the values cannot be shown. A long list of changes folds behind a button. Import it from `@lcabrera/ui/components/ActivityList`. Its texts are the new `activity` translations, in English unless your application translates them.
- f11c880: A `Form` with a required checkbox is no longer sent while the box is unticked. The field shows its message and takes the focus, and its label now carries the `*` of a required field. Before, `clientValidation.required` did nothing once the value was `false`, so a form that relied on that now stops: remove `required` from a checkbox that may stay unticked. A `boolean` field with `variant: 'toggle'` still passes when it is off.
- 13fe123: A single `VirtualSelect`, and so a `select` field of a `Form`, keeps its value when the option already chosen is clicked or tapped again. The click no longer clears the field; the list closes, as it did with Enter. Delete and Backspace still clear a single value. If you have an optional list with no empty option, add one, such as `{ label: 'None', value: '' }`: without a keyboard there is no other way to clear it now. `mode='multi'` is unchanged. A `VirtualList` with `hasCheckboxes={false}` follows the same rule: clicking its selected option calls `onChange` with that value instead of an empty list.

### Patch Changes

- ba08e94: A `Form` field no longer tells the browser that it takes a one-time code. Without `autoComplete`, a `text`, `email`, `tel`, `number` or `currency` field now renders `autocomplete="off"`, and a `password` field renders `new-password`, because browsers fill saved passwords in spite of `off`. These fields still ask password managers to skip them, and a `textarea` still renders no hint. Browsers may offer a saved address or contact on a field they recognize as one, because some of them do so in spite of `off`.

  To have another value, set `autoComplete` on a text field: `current-password` on the password of a sign-in form, where `new-password` can make the browser suggest a new one, or `one-time-code` on a field that does take a code. `number` and `currency` fields take no `autoComplete`.

- c07acd1: The knob of a `ToggleSwitch`, and of a `boolean` field with `variant: 'toggle'`, can be seen in every theme, off and on. It was drawn in `surfacePrimary`, almost the colour of its track. When off, the knob is now `textSecondary`. When on, the track is now `brandSecondary` instead of `brandPrimary`, with the knob in `brandSecondaryText` and the check icon in `brandSecondary`. These are the fill and text colours of the primary button, a pair a theme already keeps readable, so the track of a switch that is on changes colour in the built-in themes too. `customStylex` still wins over the track; if you recolour the track with it, check that the new knob is still visible on it.

## 0.40.0

### Minor Changes

- ebadace: `Form` takes `isFooterPinned`. Set to `false`, its buttons stay after the last field in every browser. Use it for a form that ends with a required field, such as a consent checkbox: in Chromium the pinned footer can hide that field until the person scrolls. Left out, the footer pins as before.
- cd8ff69: A single select treats an option whose value is an empty string like every other option. A `Form` select shows its label and posts the field with an empty value, also when the form starts with no value for it. Before, it showed the placeholder and posted nothing. A `Form` select without such an option does not change, and a `required` one still reports an empty value as missing.

  **Breaking:** picking such an option in a `VirtualSelect` with `mode='single'` now calls `onChange` with `['']`, where it was `[]`. `[]` now only means that the selection was cleared. What an app must change, if it offers an option with an empty value:

  - A handler that reads `[]`, or `selected.length === 0`, as that option has to accept `['']` too. `selected[0] ?? ''` gives the same result as before.
  - With a `name`, the select posts one empty value for that option once the app keeps `['']` as `selected`. A server that read a missing field as that option has to accept an empty one too.
  - The same goes for the action of a `Form` with such a select: the field is now in the form data, with an empty value.

- 8c4c747: `Select` shows its whole text in WebKit, the engine of Safari, at every size and with a mouse or a touch screen. WebKit cut the top and bottom of the letters. Each size keeps its height.

  `Select` now draws its own arrow, the same in every browser, in the colour of the text. A `customStylex` that sets `backgroundImage` replaces the arrow. The arrow keeps 24px at the end of the select, which `paddingInlineEnd` changes and `paddingInline` does not.

  A disabled `Select` is dimmed to 60% in every browser, as a disabled `Button` is. Only Chromium dimmed it before, to 70%.

### Patch Changes

- c0cf9ff: In an `Agenda` with `renderEventDetails`, the tooltip of an event stays hidden while the details of that event are open.

  An event for which `renderEventDetails` returns `null`, `undefined` or `false` opens no popover. Selecting it calls `onSelectEvent`, closes a popover open for another event and leaves focus on the event. Before, it opened an empty one.

  `renderEventDetails` now runs while the agenda itself renders. If yours calls a React hook directly, which React's rules do not allow, selecting an event throws. Move the hook into a component that the function returns.

## 0.39.0

### Minor Changes

- 90e6005: In a navigation collapsed to icons, Enter opens the focused link, and Tab stops once on each link. The tooltip around a `NavLink` took the key for itself and added a second stop with a button role. Escape now also closes the tooltip of a `NavLink` or `Button` that has the focus.

  `Tooltip` takes `isChildInteractive`, for a child that is a component rendering a link, a button or a field.

## 0.38.0

### Minor Changes

- 0ca2c0f: A `Form` field takes `type: 'tel'`, which renders `<input type="tel">` so a touch device shows its phone keyboard. Every text field (`text`, `email`, `password`, `tel` or `textarea`) takes `inputMode`, which goes on the control: `'numeric'` shows the number keyboard for a code of digits. `BaseFieldType` includes `'tel'`, so the `field` builder makes one too. Neither option checks or formats the value, and a field without them renders as before.

### Patch Changes

- 7d76c5f: `LineChart` writes the hour of a point's time as its locale does: `09:05` in Dutch, German or French, and still `9:05` in Spanish and `9:05 AM` in American English. In the locales that pad the hour, Node wrote `9:05` and Firefox `09:05`, so a server-rendered chart did not match in Firefox.
- e63bb96: In a collapsed sidebar, the footer's log out button, theme button and theme picker have the same size as the navigation links, at every navigation size. Before, only the two smallest sizes matched, and the theme picker was 44px wide and high at all of them.
- f258b71: `Form` keeps what a reader enters before the page's scripts load. Text, textarea, number, currency, date, checkbox, toggle and radio fields now take over what their control holds when the form hydrates. Before, the form did not know about it: a filled required field was reported as empty, and the text could disappear. `onValuesChange` is called for each field taken over.
- a3ad342: The heading of a foldable navigation group now looks like a heading: smaller than the links, in the secondary text colour, with its chevron at the end of the row. A plain heading, with `isCollapsible: false`, gets the same smaller text. A group that shows a heading has more space above it, and below it when a link or button follows. The collapsed sidebar and horizontal navbars do not change.
- 39bcc9a: `Table` no longer calls a column's `render` for its loading rows, whose fields are all empty text. A `render` that read another type, such as `row.tags.join(', ')`, threw while the data was pending, and a server-rendered page answered 500. Real rows keep their `render` during a reload.
- 74fa55e: On a touch screen (`pointer: coarse`) the text of every form field, native select, table filter and list search is at least 16px, so Safari on an iPhone no longer zooms into the page when one gets the focus. This covers every `size` of `TextInput`, `Textarea` and `Select`, and the button of `FileInput`, which uses the same sizes. With a mouse nothing changes. The size still follows `fontSizeSm` when a typography theme sets it above 16px, and a `fontSize` in `customStylex` still wins, so a control that sets a smaller one there keeps it. A date range in a table filter takes two lines on a touch screen too narrow for one. A `Select` with no `size` has less block padding there, because a native select cuts its text at its padding.

## 0.37.0

### Minor Changes

- f532e27: A `Table` number filter reads a decimal in the locale in use, so 45,5 in Spanish or Dutch filters by 45.5. Chrome used to drop the comma and the table filtered by 455. Text that is not a number no longer filters: the input is marked invalid and shows the new `filters.notANumber` translation. The inputs are text inputs now, so a test finds them by the `textbox` role and not by `spinbutton`.
- 37132d0: An app can offer any number of named themes. `RootComponent`, `AppProviders`, `AppDocument` and `getRootLoaderData` take one `themes` object: `defaultKey`, `options` with a `key`, a `label`, a `colorScheme` and `styles`, and an optional `system` that follows the device. The reader's theme is in the server's HTML, on `<html>` and on the app surface, and a token a theme leaves out keeps the built-in value of its `colorScheme`.

  The navigation footer shows a picker in place of the light and dark button. `ThemePicker` is exported for any other place, with an icon-only form, and `useTheme` returns `namedThemes` with the chosen key, the options and `chooseTheme`. A pick changes the page at once and does not run its loaders again.

  `themes` replaces `defaultTheme`, `isThemeFixed`, `onThemeChange` and `themeOverrides`, which are ignored when it is set. An app that does not pass it behaves as before.

  `Select` takes an optional `icon`, drawn in a 44px square in place of the chosen option. `Translations` has one new text, `navigation.theme`.

- 1a50e09: `getNavigationItems` can return groups of links beside single links and buttons. A group is an item with `type: 'group'`, an `id`, a `label` and its `items`, and the expanded sidebar and the phone menu draw its label as a heading that folds and unfolds them. The reader's choice is saved per `id` in the global settings and is in the server's HTML. `isInitiallyOpen: false` starts a group folded, and `isCollapsible: false` makes the label a plain heading. The collapsed sidebar shows every link with a line between groups, and a group with no items renders nothing.

  `NavbarItemConfig` now includes `NavbarGroupConfig`, so code that reads `to` or `onClick` from an item has to check `type` first. The new `NavbarControlConfig` is the union of a button and a link that `NavbarItemConfig` was before.

### Patch Changes

- 6395517: `Agenda` writes a slot's time in the short form of its locale: `09:00` in Dutch, German or French, and still `9:00` in Spanish and `9:00 AM` in American English. In the locales that pad the hour, Node wrote `9:00` and Firefox `09:00`, so a server-rendered agenda did not match in Firefox.
- 6cc806f: **Breaking:** `loadUserPermissions` takes a required `membersTable`, and the owner role counts only while the person's membership is `active`. An invited or disabled person with that role now gets `isOwner: false` and none of the owner's keys, which is what `isLastOwner` already said of them. Other roles are read as before.

  What an app must change:

  1. Add `membersTable` to every `loadUserPermissions` call, with the table you pass to `isLastOwner`:

     ```ts
     loadUserPermissions({
       membersTable: 'memberships',
       schema: 'app',
       tx,
       userId,
     });
     ```

  2. Check that the app role may `SELECT` from that table. It may if the table is in the `tables` of `toAppRoleSql`.
  3. Set the membership to `active` when a person accepts their invitation. Until then an invited owner has no owner rights.

- 1979caf: `Agenda` prints the same date and time ranges on the server and in the browser. Node writes thin spaces around the dash of a range and Chromium writes plain ones, so a server-rendered week with `getDateHref`, or an agenda with events, failed to hydrate.
- 6a2698b: `Form` follows `cancelTo` after it has mounted. Removing it takes the Cancel button away, adding it shows the button, and a new path is the one the button goes to. Before, the form kept the value it was first given.
- 57ca891: Settings changed several times in quick succession keep the last change. On a page's first save, an older change could be the one left in the cookie, so a reload brought it back, and a table's URL could keep the older sorting or filters. When saves overlap, their final values are now sent once more after all of them finish.

## 0.36.0

### Minor Changes

- ddc9406: `Agenda` gains event marks, event details, keyboard access to its headers and themes in `customStylex`, and `Tooltip` gains `isOpen`.

  - **Marks.** An `Agenda` event can carry `marks`, drawn after its label. A mark with an `icon` is drawn as that icon, with its `label` as the icon's accessible name; one without an icon is drawn as its `label`. The mark labels follow the event's label in the block's accessible name and tooltip, and the `event` and `timeOff` texts of the `agenda` translations receive them as `marks`. The `AgendaEventMark` type is exported.
  - **Event details.** `renderEventDetails` opens a popover anchored to the selected block, holding what it returns, and `onSelectEvent` is still called. Its second argument holds `close`, so the content can hold a button that closes the popover and gives focus back to the block; a function that takes only the event keeps working, and the `AgendaEventDetailsArgs` type is exported. The popover takes focus when it opens. Escape, wherever focus is, or a click outside closes it and gives focus back to the block, unless the click lands on another control, which keeps it. The popover sits beside the block, before it or below it, or in the middle of the viewport when there is no room, and always inside the viewport; one taller than the viewport scrolls inside itself. It shows its event as new `events` with the same `id` hold it, and closes once the grid no longer draws the event's block.
  - **Headers.** The day and resource headers join the grid's roving focus: Up from a column's first slot or event reaches its resource header and then its day header, Down comes back, and Left and Right move along a header row. A header too long for its column shows its whole text in a tooltip on hover and while it has focus, and a grid where nothing can be selected takes one tab stop on its first cut header.
  - **Themes.** `Agenda`'s `customStylex` takes a `stylex.createTheme` result, on its own or in a list with styles, so the theme example in the README typechecks.
  - **Click outside.** `useClickOutside` also calls back for a press on a disabled button, input, select or textarea outside its element, for which browsers send no `mousedown`, so such a click closes the event details, `VirtualSelect` and the phone menu.
  - **Tooltip.** `Tooltip` takes `isOpen`, for a trigger whose container takes focus for it and is named by the same text. It no longer shows or hides its popover twice when hover and focus both reach it, which the first browsers to ship popovers threw on.

- 75f387f: `VirtualSelect` and `VirtualList` call `onFetchInitial` once per mount, also when the function is written inline. In an application without React Compiler, an inline `onFetchInitial` that set state was called on every render and the page never stopped rendering. With React Compiler, a function that changed because a value it reads changed used to fetch again. It no longer does: to reload the options for a new source, for example the cities of another country, change the component's `key`.

### Patch Changes

- 4cad78b: The sidebar's collapse and expand button is drawn at the size of the collapsed navigation links, at every navigation size. Its icon was smaller than theirs at `compact`, `small` and `medium`, and its box was narrower at `medium` and `large`.
- dde331c: `ScrollProgress`'s `customStylex` takes a `stylex.createTheme` result, alone or in a list with styles, so a `scrollProgressVars` theme typechecks on the line itself. Only the type refused it before.

## 0.35.0

### Minor Changes

- f1ef71f: Adds `Agenda`, a day or a week of time slots with one column per resource, from `@lcabrera/ui` and `@lcabrera/ui/components/Agenda`. It draws events at their wall-clock times in one IANA `timeZone`, daylight-saving days included, with overlapping events side by side. A free slot calls `onSelectSlot`, or is a link when `getSlotHref` is given, and an event calls `onSelectEvent`. `openRanges` closes every slot outside a resource's ranges, a short event keeps its full label in its accessible name and a tooltip, and the grid has one tab stop moved by the arrow keys. Its texts come from the new `agenda` section of the translations and its formats from `useLocale`, and `agendaVars` from `@lcabrera/ui/components/Agenda/Agenda.vars.stylex` sets its sizes and colours.
- a625cc5: `useIsHydrated` is exported from `@lcabrera/ui/hooks`. It returns `false` on the server and during hydration and `true` after, the same signal the package's fields and links already use. A component that shows something only the browser knows can render the server's markup until it returns `true`, so the first client render matches the server and hydration reports no mismatch. The hook itself is unchanged.
- 3ddf76f: `RouteErrorBoundary` takes `notFoundIllustration`, the picture to show when the error is a 404 route response. It replaces the broken-data-connection illustration for that response, and `null` shows none. Every other error, a thrown `Error` and a response with any other status included, keeps the broken-data-connection illustration. Without `notFoundIllustration`, every error shows that illustration, as before.
- ec4d83f: New style recipe for a list item that grows into the page it opens, at `@lcabrera/ui/design-system/tokens/pageTransition.stylex`. `pageTransitionStyles.root` goes on `<html>` and cross-fades the two pages; `shared(name)` goes on the item being opened and on its counterpart on the detail page, which then moves and resizes from one place to the other; `still(name)` keeps a header both pages have from fading. The links take the router's `viewTransition`, and the router's `useViewTransitionState` says which item to name. `pageTransitionVars` holds the durations and the easing for a theme on `<html>`. Every duration is zero under `prefers-reduced-motion: reduce`, and a browser without view transitions changes page at once. No CSS file is needed. The README has the recipe.
- 285f60a: A permission check for routes, from `@lcabrera/ui/server`. `createPermissionsMiddleware({ findSession, loadPermissions, loginPath })` goes on the root route: once per request it calls your `findSession` with the request and the context, and for a session whose `scope` is `null` it calls your `loadPermissions` with that session, then puts the result on `permissionsContext`. A session with any other `scope`, an empty one included, loads no permission at all. It throws at creation when `loginPath` is not a path on this site, such as `login` or `https://example.com/login`. `requirePermission({ context, key })` goes in each loader and action: it throws a redirect to `loginPath` when there is no session, and a `403` response for a scoped session or a session without the key, and returns the session's keys when it holds the key. Without the middleware it throws an `Error`, so the route answers `500` and never passes. The types `RouteAccess` and `PermissionsSession` are exported too. The README shows the middleware over `findSession`, `withTenant` and `loadUserPermissions` from `@lcabrera/server`, how to send the keys to the browser from the root loader, and what happens on a URL that matches no route and in a resource route. No existing export changes.
- c9499cf: `RolesScreen` edits the permission keys of one role: a row per resource, a column per action and a tick box for each key in `permissions`, built as a `Form` around a static `Table`. It saves nothing itself. Its Save calls `onSave` with the keys added, the keys removed and every key the role holds after the edit, and stays disabled until the ticks differ from `roleKeys`. Row and column labels come from `resourceLabels` and `actionLabels`, a tick box is named from them by the new `rolesScreen.permission` translation or by `permissionLabels`, and every other text is a `rolesScreen` translation that `labels` can replace. A permission marked `isRetired`, and a key outside `grantableKeys`, is disabled with its reason shown under the box. A resource with no key for an action leaves an empty cell. `isSystemRole` ticks and disables every box and has no Save. It is exported from the root barrel and from `@lcabrera/ui/components/RolesScreen`.

  A `Table` column takes `shouldFitLabel`. In the static layout a header label does not widen its column, so a label longer than the column's cells is cut with an ellipsis; with `shouldFitLabel` set, the column is at least as wide as its label. The virtual layout ignores it.

  A disabled `Checkbox` is now filled with the `disabled` colour and drawn with the `disabledText` border, so it no longer looks like a box that can be ticked.

- 69c4a61: `ScrollProgress` is a decorative line fixed to the top of the viewport that fills as the reader scrolls, with CSS scroll-driven animation and no script. It follows the document's scroll by default. With `follows='element'` it follows the element carrying `scrollProgressStyles.followed`: empty until that element's start reaches the top of the window, and full once its end reaches the bottom. `scrollProgressStyles.scope` lets the line and the element sit in different components. The line is `aria-hidden`, takes no pointer events, sits one above `zIndex.sticky`, stays empty on a page that cannot scroll, and renders only where scroll-driven animations are supported and motion is allowed. `scrollProgressVars`, exported from `@lcabrera/ui/design-system/tokens/scrollProgress.stylex`, sets its colour and thickness, and `customStylex` is applied last.
- 9fb6a42: `@lcabrera/ui/hooks` exports `useStoreSelector` and `ProvideStoreContext` beside `useStore`, so an application builds a store the way the package does, without copying the two hooks. `useStoreSelector({ selector, store })` reads one slice of a `useStore` store through `useSyncExternalStore`, with the server snapshot while rendering on the server and hydrating. `ProvideStoreContext` puts a typed store value into a context whose type is erased at the module level, which is what a provider with a generic state type needs since `createContext` cannot be generic there.

### Patch Changes

- 9e44f07: `AppShell` now resets and restores the position of the area its routed content scrolls in, which `ScrollRestoration` does not reach because it scrolls only the window. A navigation to another pathname starts the page at the top, or at the element its `#hash` names. Back and forward return to the position each history entry had. A navigation that changes only the search string of the current pathname keeps the position, and so does one with `preventScrollReset` or a `POST`, `PUT`, `PATCH` or `DELETE` submission whose action does not redirect. Before, a new page opened at the offset the previous page was left at. Positions are kept in memory, so a full reload starts at the top.
- 1097444: The README has a section that puts the sticky header, `ScrollProgress`, `BackToTopButton` and the page transition on one page, with every style for `<html>` in one array. It also says that the progress line counts from under the header when `stickyHeaderStyles.root` pads the document's scroll.
- @lcabrera/api@0.7.0
  - @lcabrera/utils@0.7.0

## 0.34.0

### Minor Changes

- f97fa1b: `AppProviders`, and so `RootComponent`, reads the theme, the global settings and the language from the loader of the route whose id is `root`, wherever it is rendered. Rendered in a nested layout route whose loader returns none of them, it used that loader's data and fell back to the defaults; it now applies the values the root loader returns. Each value is read on its own: it comes from the `root` route when that route's loader returns it, and otherwise from the loader of the route `AppProviders` is rendered in. A nested loader that returns a value the root loader leaves out is still read, and when no route has the id `root`, every value comes from the route it is rendered in, as before.
- f97fa1b: `Button` and `NavLink` take `labelStylex` and `iconStylex`, applied after the package's own styles on the label and on the icon box, so a caller can size an icon other than 20px or restyle the label without a reset.

  `hasLabelWrapper={false}` renders the children straight into the element, where each one is a flex item spaced by the element's `gap`: an icon, a word and a count, for example. The label box is then gone, so there is no ellipsis and no collapse to the icon. An icon-only button or link keeps its label box. An `inline` link has no `gap`, so its children flow with the surrounding text.

  `NavLink` takes `activeStylex`, applied after `customStylex` only while the link is active.

  The label's clip edge now sits a few pixels outside its text, padding cancelled by an equal negative margin, so the last glyph of a label that fits is drawn whole; a long label still truncates with an ellipsis, and the label's size and position do not change.

  The README says to override padding with `paddingBlock` and `paddingInline`, since a `padding` shorthand loses to the sizes' longhands.

- f97fa1b: `ToggleSwitch` takes an optional `labelId`, set as the id of the element that renders its `label`, so the switch's `aria-labelledby` can name that label followed by other text. Left out, the label renders without an id as before.

  In the table settings drawer's column list, each row's pin and show switch now uses it: the switch's name is its visible label followed by the column's label, such as "Pin Status" and "Show Status", so a screen reader can tell one row's switches from another's. The action word still comes from `tableSettings.pinColumn` and `tableSettings.showColumn`, so an override still opens the name, and no translation entry was added. The visible text and layout are unchanged.

- f97fa1b: A date filter offers the operators `onOrAfter` and `onOrBefore`, which keep the day itself and every day after or before it. The operator select lists them as `On or after` and `On or before`, which an app translates through the new `onOrAfter` and `onOrBefore` texts of `dateOperators`. A table that filters in the browser compares them by the day the cell shows, as it does the other date operators, and the `filters` URL param writes them as `oa` and `ob` and reads them back.

  An app whose translations satisfy the complete `Translations` type must add `dateOperators.onOrAfter` and `dateOperators.onOrBefore` to them, or its typecheck fails. An app that passes partial overrides gets the English defaults.

- f97fa1b: A `Form` field of type `textarea` takes `rows`, the lines it starts at, and `maxRows`, the lines it grows to before it scrolls, and passes both to its `Textarea` unchanged. With `rows` set, the field drops the form's default starting height and starts at that many lines. Left out, the field renders as before: it starts at the form's default height and grows to the `Textarea`'s 20 lines. The `email`, `password` and `text` field types do not accept either prop.
- f97fa1b: `FilterIcon`, `LogOutIcon` and `SortClearIcon` are exported from the root entry and the `Icons` barrel, and each has its own subpath, `@lcabrera/ui/components/Icons/FilterIcon` and the same for the other two. Until now an app could not import them. The `Icons` barrel now exports every icon folder in the package except `IconBase`, the internal svg wrapper the icons are drawn with, which stays internal.
- f97fa1b: A group key bucketed by a period now shows its period in the table's locale instead of the key the server sends. In `en-GB`, a day key `2026-12-25` shows `Friday, 25 December 2026`, a month `2026-12` shows `December 2026`, a quarter `2026-Q4` shows `Q4 2026` and a year `2026` shows `2026`. The label is formatted in UTC from the key's calendar parts, so the runtime's time zone cannot move it to another day. The column's `format.date` `locale` replaces the table's locale for the label, and its `preset` sets the style of a day, `full` when unset. A quarter's wording is the new `grouping.periodQuarter` translation, `({ quarter, year }) => string`, which receives both numbers written in the locale's digits. Drilling into a group, the URL and the sort order keep the key unchanged, a key without its period's form is shown as it is, and a key not bucketed by a period renders as before.

  An app whose translations satisfy the complete `Translations` type must add `grouping.periodQuarter` to them, or its typecheck fails. An app that passes partial overrides gets the English default.

- f97fa1b: `SidePanelTitle` takes an optional `customStylex`, applied after its own title styles, so a font family, size or weight set there replaces the title's own on the heading element itself. Left out, the heading renders with the same classes and attributes as before.
- f97fa1b: The sticky header recipe takes the band's sizes and colours from a theme. `stickyHeaderBandVars` holds `rowHeight`, `compactRowHeight`, `titleFontSize`, `compactTitleFontSize`, `background`, `compactBackground` and `compactShadow`. A `stylex.createTheme` on it, applied to `<html>` next to `root`, changes `band`, `row` and `title`, their compact keyframes included, and a value can differ by width. `rootPadding` and `rootPaddingWithSecondaryRow` follow an overridden `rowHeight`. Every variable is unset until a theme sets it, and each hook then falls back to its own value where it is drawn, so without a theme the recipe renders as before. `stickyHeaderConditions` exports the recipe's `@supports` condition for scroll-driven animations and its `prefers-reduced-motion: no-preference` condition as StyleX constants, which an application's own `stylex.create` can key on.

  `AppDocument`'s `customStylex` takes a `stylex.createTheme` result next to its styles, so a theme on `stickyHeaderBandVars` goes on `<html>` beside `root` without a cast.

- f97fa1b: `createTableRouteLoader` takes `defaultFilters`, an object keyed by the row's fields with a `ColumnFilter` for each, for example `{ placed_on: { operator: 'after', type: 'date', value: today } }`. The keys are checked against the row type. A request whose URL has no `filters` param is read with the default: `fetchPage` receives it, and it shows in the column settings, their chips and the table settings filters like any other filter. An entry naming a column that is not in `columns`, or a filter the column cannot apply, is dropped as it would be from the URL. Filters in the URL override the default. Removing the last filter writes `filters={}`, so the default does not come back on the next request, and a group-details link carries the default while the URL names no filters. Routes without the option, or with `includeFilters: false`, behave as before. `TableCapabilityState` gains `hasDefaultFilters`.
- f97fa1b: `TableColumn` takes `grouping`, a `TableColumnGrouping` with two options. `defaultPeriod` names the period a new group key on the column starts at, for example `{ defaultPeriod: 'day' }`; the header menu and the settings drawer both apply it, and it is ignored when the column's capability does not offer that period. `isRawPeriodHidden: true` leaves Raw out of the key's period select, so a new key starts at `defaultPeriod` or else at the first period offered. A key that is already raw, such as one read from a URL with no period, keeps Raw in its select until another period is chosen. A column without either option groups and lists its periods as before.
- 1dafc29: `RootComponent`, `AppProviders` and `ThemeProvider` take `onThemeChange`, a function that saves the theme a reader picks. With it, choosing a theme with the navigation's theme button or with `setPreference` from `useTheme` applies the theme on the page and calls `onThemeChange` with the preference (`light`, `dark` or `system`). Nothing is posted to the persist-cookie action, so an app can keep the theme in its own `HttpOnly` cookie or in a user profile, and does not need that action for the theme. Without `onThemeChange`, the choice is saved in the theme cookie through the persist-cookie action, as before. A fixed theme (`isThemeFixed`) never calls it.

### Patch Changes

- f97fa1b: `BackToTopButton` now shows at the end of a page shorter than two viewports. It shows once the end of the page is less than one viewport away and the page is scrolled past half the distance it can scroll, clamped between a quarter of a viewport and one viewport. Before, it needed a scroll of more than one viewport, so a page one and a half viewports tall never showed it, even at its end. A page that scrolls a quarter of a viewport or less never shows it. On a page three or more viewports tall it shows and hides where it did, and on a page two to three viewports tall it shows slightly earlier, from half its scroll. The threshold has no step in the page's total height, so a document whose height changes by a few pixels during a scroll does not switch the button on or off.
- f97fa1b: A grouping change that moves only a group key's period now applies. Picking another period for a key already in the table settings drawer, or a period for a key that had none, and accepting regroups the table and writes the new period into the `grouping` search param. Before, the drawer's period select snapped back and Accept kept the old grouping, so the only way to move a key to another period was to remove it and add it again. A grouping update that changes only `totalsPlacement` also counts as a change now. Accept still takes the totals position from the drawer's own totals control, so a drawer left open after an earlier Accept does not write the `grouping` param again when nothing in it changed.
- Updated dependencies [f97fa1b]
  - @lcabrera/api@0.7.0

## 0.33.0

### Minor Changes

- e7800f8: `NumberFormatOptions` takes `useGrouping`, and `formatNumber` passes it on to `Intl.NumberFormat`: `useGrouping: false` writes `1179` where the locale would write `1,179`. A table `number` column forwards it from `format.number`, in its cells and in its group-row aggregates. Leaving it out writes what it always did.
- 18c07ff: A grouped table draws a group key through its column's `cell` renderer, so a group row shows a key the way that column's cells show it, at every grouping level, on subtotal rows and inside the link to a group's rows. The renderer gets the key as `value` and the group row as `row`. A renderer that returns `undefined`, a key grouped by a period, and a column with no `cell` renderer keep the label as before.

  `TableCellRenderer` takes an optional `toText`, called with the arguments `render` gets except `tone`, returning the string `render` shows. A group key cell's tooltip and the visually hidden copy of a level repeated from the row above take the first non-blank of: `toText`, the text inside what `render` returned (read through each element's `children`), the column's static filter option label, and the group's label. The built-in `badge`, `delta` and `text` renderers give a `toText`. The new `TableCellToTextArgs` type names its argument.

- cda2435: A static filter's options can have display labels. `createStaticFilterOptions` takes each option as a plain value or as `{ label, value }`, and `StaticFilterOptionsDescriptor` gains the optional `labels` member, a plain object keyed by value. The select filter lists the labels, and its chips show the label of each chosen option in the column settings and in the table settings filters. A search in the list matches the labels. Filtering, the `filters` URL param and every saved entry still hold the value. A value with no label shows as itself, and a descriptor without `labels` renders as before. Each label must be unique, because the list identifies an option by its label.
- 2a5d52d: `createTableRouteLoader` takes `defaultColumnVisibility`, an array of the column keys hidden when the request carries no saved visibility, for example `['id']`. The keys are checked against the row type, as `defaultSorting`'s are. A key naming a column that is not in `columns` is dropped. Any saved visibility overrides the default, including a saved choice to show a default-hidden column or to show every column. The loader returns the resolved set in `columnsState.columnVisibility`, so the server render and the first client render hide the same columns. Clear in the table settings drawer shows every column, and once accepted the default does not come back. Routes without the option behave as before.

### Patch Changes

- d0916f3: A `Form` whose footer mounts after the form, for example one with `hasSubmit={false}`, no `cancelTo` and no `footerActions` that gains a footer action later, now reserves the footer's height, so the sticky footer no longer covers the last field. A footer that is removed returns the reserved space to 0, and one that comes back is measured and followed again. A form that mounts with its footer behaves as before.
- 2191d10: A `Form` whose only node is a tab group now starts its tab panels' content and its footer's first button on the tab strip's edge, which is the form's own start edge. Before, both sat `spacing.sm` further in than the strip. This is the edge a tab group beside other root nodes already used, so the two layouts now line up the same way. A host that dropped its inline padding for such a form, for example through a `Modal`'s `bodyStylex`, should keep at least `spacing.xxs` of it now: the content sits on the host's edge, and a focused field's ring takes that much room past it. A tab group inside a `group`, a `row` or another tab keeps its inset.

  The same form no longer reserves a scroll bar's width at the end of its tab panels while their fields fit. The panel content now ends where the tab strip and the footer end. The space is reserved once the panels have overflowed, as it is for a form's field list. A standalone `Tabs` keeps its gutter from the first layout, so a fixed-height `Tabs` still scrolls and its content does not shift sideways when a panel starts to overflow.

- Updated dependencies [e7800f8]
  - @lcabrera/utils@0.7.0
  - @lcabrera/api@0.6.5

## 0.32.0

### Minor Changes

- 11f0ef5: `TextInput`, `Textarea` and `Checkbox` draw their border in the error color when `aria-invalid` is set to anything but `undefined`, `false` or `'false'`, inside `Form` and outside it. `customStylex` is still applied last, so a caller can draw the state another way. In `Form`, a `text`, `email`, `password`, `textarea`, checkbox `boolean`, `number`, `currency`, `date` or `datetime` field with an error now draws that border. Toggle, select, radio and file fields look as before. Tests now pin that `serverErrors` passed without a submit show at their fields without moving the focus, and that `{}` clears them.
- 5b93ccf: A `Form` text field (`text`, `email`, `password` or `textarea`) takes `lang`, a BCP 47 tag. It is put on the rendered input or textarea, and in `view` mode on the shown value, so browsers spell-check and hyphenate in that language and screen readers read it with the right voice.
- 93d7e3e: `Form` takes `footerActions`: buttons drawn in its footer after Submit and Cancel. Each is called as `onClick({ values })` with the values at the click, edits not yet sent included, and sends nothing itself. Each is drawn like Cancel unless it is given a `variant`, and it can be `isDisabled`. `hasSubmit={false}` drops the Submit button, and the form then refuses every submit, Enter in a single input included. A form with no Submit, no Cancel, no actions and no `children` draws no footer.
- 9d2d5cd: In a browser that supports scroll-driven animations and `scroll-state` container queries, `Form`'s footer now sticks to the bottom edge of the nearest scroll container, so its buttons stay in view while the top of a tall form is on screen. The fields are cut off where the footer begins, and the footer paints no background, so the surface under the form shows through it unchanged, glass or not, in light and dark themes. The footer is pinned only while the end of the form is below the fold, so a form that fits renders exactly as before. An application that capped the form's height only to keep the buttons visible can drop the cap there. In other browsers, Firefox and Safari included, the footer stays after the last field, as before. In a container that already caps the form, such as a `Modal` body, nothing changes in any browser. Tabbing to a field the footer covers scrolls that field to the middle, while a control in a popover or `dialog` inside the form, such as a `VirtualSelect` list's search box, is left where its component placed it. A tall form inside a scrolling `SidePanelBody` now keeps its buttons at the body's bottom edge, over the panel's own glass.
- 9b68828: A `Form` `tab` node takes a `badge` on each tab, shown after its label and read with it as the tab's name, so a screen reader hears "English ready". The node also takes `selectedTab` and `onSelectedTabChange(label)`. The callback is called when the person picks a tab, and when a failed submit opens the tab holding the first invalid field, but not for a tab that is already open. `selectedTab` is taken only with `onSelectedTabChange`. With it set, the application decides which tab is open, and a failed submit asks it for the invalid field's tab, whose field takes the focus once the tab opens. Without it, the form keeps the open tab as before.
- 0e1a0f2: `TableRouteView` takes `cellRenderers` and `cellPalette` and passes both to `TableLayout` unchanged, so a table rendered from `createTableRouteLoader` data can draw its columns' `cell` calls with renderers registered on the client. A renderer is a function and cannot travel in loader data, so this prop is the only way to give a route table one without composing `useTableRoutePage` and `TableLayout` by hand. When the loader also sends a `cellPalette` in `columnsState`, the two are merged tone by tone and the prop wins: a tone both name takes the prop's colours, and a tone only the loader names keeps the loader's. Without either prop, the table renders as before.
- 36221a5: A header band for a page whose document scrolls, outside `AppShell`, that stays at the top of the viewport and becomes compact over the first 120px of scroll, with no script. It ships as `stickyHeaderStyles` from the new subpath `@lcabrera/ui/design-system/tokens/stickyHeader.stylex`, one hook per element: `root` (or `rootWithSecondaryRow`) for `<html>`, `container` for the band's parent, `band`, `row`, `title`, `control`, `foldOnCompact` for an optional secondary row, `skipLink`, `bandFocusable` for any other link or button in the band, and `timeline` for an element of the application's own that should compact with the band. The band's background goes from opaque to a translucent fill, and a shadow line appears. The row and the title get smaller, the controls settle at 40px, and below 768px the secondary row folds away. The sizes change only under `prefers-reduced-motion: no-preference`; the colours change under Reduce Motion too. A browser without scroll-driven animations animates nothing and shows the band sticky at its full size with the compact colours. An element of the application's own on `timeline` keeps its start state there, because the hook sets the animation's duration and fill mode only where scroll-driven animations are supported. `root` pads anchor jumps and focus scrolling below the band. `title`, `control` and `bandFocusable` give their element a negative scroll margin of the larger root padding, so focusing an element that is already in the band does not scroll the page back to the top. The animated hooks follow the document's own scroll, and each is an array of two styles that `stylex.props` takes as it is. `stickyHeaderVars` holds the fold animation, the root padding and the secondary row's height, so an application can fold the row and pad anchor jumps under its own media query.

  `AppDocument` takes `customStylex`, which styles its `<html>` element. Without it the markup is unchanged.

- 95d4f81: `createTableRouteLoader` takes `defaultSorting`, the order a request opens in when its URL has no `sorting` param. The primary key is still appended as the tiebreak, an entry naming a column that is not in `columns` is dropped the same way one in the URL is, and a sort in the URL overrides the default. On a route with a default, clearing the sort in the grid writes `sorting={}` to the URL, so the loader runs again and the rows, the column headers and the next page all go back to primary-key order. The default comes back only on a URL with no `sorting` param. `metaState.hasDefaultSorting` tells the client that the route has a default. Routes without one write the same URLs as before.

### Patch Changes

- 24fa6d5: In a `Form` whose root holds a `tab` node beside other nodes, the fields in the tab panels now start on the same edge as the tab strip and the footer's first button. Before, the panels kept the `Tabs` inline inset, so those fields started `spacing.sm` further in, and ended as much short at the other edge. A form whose only node is a tab group keeps the inset, and the footer still follows it. A tab inside a `group`, a `row` or another tab keeps it too.

## 0.31.0

### Minor Changes

- f8d652d: `ArrowUpIcon` joins the icon set. It is drawn on the set's 24 by 24 view box with its 2-unit round stroke, renders 24 pixels square by default and takes the same `IconProps` as the other icons. Import it from `@lcabrera/ui`, from `@lcabrera/ui/components/Icons`, or from its own subpath, `@lcabrera/ui/components/Icons/ArrowUpIcon`.
- f8d652d: `BackToTopButton` is a round button fixed to the bottom inline-end corner of a page whose document scrolls. It takes a required `label`, its accessible name, an optional `focusTargetId`, and a `customStylex` applied last. It shows once the page is scrolled past its first viewport and its end is less than one viewport below the viewport, so it never shows within the first viewport and does not flicker when the document's height changes during a scroll. The server renders it hidden. A focused button stays shown, so focus never drops to the page body. A click scrolls the document to the top, smoothly or instantly when the reader asks for reduced motion, and then focuses `focusTargetId` without a second scroll. Import it from `@lcabrera/ui` or `@lcabrera/ui/components/BackToTopButton`.
- 87f435c: `Form` takes a `ref` to a `FormHandle`, exported from `@lcabrera/ui/components/Form/Form.types`, for putting values in after mount. `setValues(values)` changes the given fields, clears their errors and keeps the values the form mounted with as the baseline, so an `edit` form becomes submittable where they differ. `reset(values)` makes the values the new baseline, giving the fields left out their empty value, and `reset()` goes back to the baseline; both clear every error. Neither calls `onValuesChange`.
- fc2eb25: `Form` takes an optional `onValuesChange({ changedAccessor, values })`. It is called after each edit that changes a value, with every value of the form and the accessor of the field that changed. Its argument's type, `FormValuesChangeArgs`, is exported from `@lcabrera/ui/components/Form/Form.types`. It is not called on mount, when `serverErrors` arrive, or for an edit that leaves the value as it was, and each render's function is the one called. An editor that saves while a person types can now be built on `Form`.
- dd7719c: A dialog `SidePanel` can close on a press outside it. Set `isLightDismiss` and the panel renders `closedby="any"`. In a browser without `closedby`, such as Safari, it closes when a press and its release both land outside the panel. Either way it closes through `onClose`, the callback Escape calls, and a drag that starts inside the panel and ends outside it leaves it open. `isLightDismiss` wins over a `closedby` passed through the dialog props. It is off by default, so a panel that does not set it still closes only on Escape and its close button. A pinned panel ignores it.
- 3e4a2d4: `SidePanelTitle` takes a `level` prop, from 1 to 6, and renders the heading at that level. It accepts the same values as `Title`'s `level`, and the styling is the same at every level. Without `level` it renders an `h2`, as before, and an `id` on it still names the dialog through `aria-labelledby`.
- 4958670: `Textarea` grows with its text instead of scrolling inside a fixed height. It starts `rows` lines tall, two when `rows` is unset, and grows up to `maxRows` lines, a new prop that defaults to 20, before it scrolls; when `rows` is larger than `maxRows`, `rows` wins. The growth is `field-sizing: content` with a `min-block-size` and a `max-block-size` that add the `size`'s block padding and the border to the line counts, so an empty field is as tall as before at every `size`. A browser without `field-sizing` keeps the fixed height `rows` gives. Dragging the resize handle now stops at the `maxRows` height and at the `rows` height, where before it had neither limit. A `customStylex` that sets `height` still fixes the height, and one that sets `minBlockSize` or `maxBlockSize` replaces the line-based bounds.

### Patch Changes

- da1147a: `ListOrderedIcon` draws its digits 1, 2 and 3 as stroked paths instead of SVG `<text>` elements. The icon now holds no text nodes, so an element holding it has only its own label as `textContent` and `innerText`, and find-in-page or a copy of that element no longer picks up "123". The digits no longer depend on the page's font. They sit where the text glyphs sat, at a stroke weight close to the old bold digits.
- 7717396: A `SidePanel` with `isLightDismiss` now behaves the same in a browser without `closedby` as in one with it. An outside press fires a cancelable `cancel` before it closes the panel, so an `onCancel` that calls `preventDefault()` keeps the panel open on both paths. Escape closes a panel shown without an overlay on both paths, as `closedby="any"` does natively, unless a handler prevents the key or the `cancel`. While a dialog opened after the panel is still open, such as a `Modal` over it or a second panel, a press or Escape goes to that dialog and the panel stays open, as in a browser with `closedby`. A panel without `isLightDismiss` behaves as before.

## 0.30.0

### Minor Changes

- c159341: A Form `group` node takes a `description` of any content, a sentence or a figure, and so does the `fieldGroup` builder. It renders under the group's heading and before its first field. A group with a description becomes a `role="group"`, named by its label, whose `aria-describedby` points at the description, and a collapsed group hides the description from view with its fields, while a screen reader still announces it on the group. A group without one renders as before.
- 3fa1668: `HelpGuide` takes two more renderers and four more style slots.

  - `renderers.media` gets `{ topic }` and draws its output between the topic's title and its intro, with no wrapper, so `null` or `undefined` leaves the topic unchanged.
  - `renderers.indexItem` gets `{ topic, href }` and fills each index entry in place of the default link. `href` is the anchor that link points at, `#` followed by the topic id, and the entry must contain its own link to it.
  - `stepsStylex` and `notesStylex` reach each topic's `<ol>` of steps and `<ul>` of notes after their default styles, so a step renderer that draws its own number can remove the list's with `listStyle: 'none'`. `stepStylex` and `noteStylex` reach each step's and each note's `<li>`.

  `HelpGuideRenderIndexItemArgs` and `HelpGuideRenderMediaArgs` are exported. A guide that sets none of the new props renders the same markup as before.

- 4dcb7a6: Nine icons join the set: `CalendarIcon`, `CameraIcon`, `ClockIcon`, `GlobeIcon`, `LifeBuoyIcon`, `LinkIcon`, `PriceTagIcon`, `ReceiptIcon` and `UsersIcon`. Each is drawn on the set's 24 by 24 view box with its 2-unit round stroke, renders 24 pixels square by default and takes the same `IconProps` as the other icons. Import them from `@lcabrera/ui`, from `@lcabrera/ui/components/Icons`, or each from its own subpath, such as `@lcabrera/ui/components/Icons/ClockIcon`.
- 721ab80: `StatusBadgeTone`, the union of the tones a `StatusBadge` takes, is exported from the root and from `@lcabrera/ui/components/StatusBadge`. Code that maps its own statuses to a tone can name the type instead of writing `ComponentProps<typeof StatusBadge>['tone']`.

  The README now says when `ConfirmDialog`'s `onConfirm` runs with `submit` set: in the confirm button's click handler, before the browser submits the form. A field of that form that `onConfirm` clears or changes is submitted with its new value, so read or change the value in the route's action, or set the field before the dialog opens. The behaviour itself is unchanged.

### Patch Changes

- dbd85fe: `AppBackground` and the reset's `body` follow the visible viewport with `100dvh`, keeping `100vh` as the fallback. A `Tabs` scroll area reserves its scroll bar gutter on the inline end edge only, so a tabbed form's fields start on its footer's first button, and a tabbed form's space above the footer scrolls with its fields. The navigation's log-out button draws an SVG icon and lines up with the links at every density, open, collapsed and in the phone menu.
- c9bb1de: The document no longer scrolls under `AppShell`. `AppDotted`, the shell's scroll area, is now `position: relative`, so an absolutely positioned descendant, such as an element styled with `accessibility.visuallyHidden`, takes the scroll area as its containing block instead of the initial containing block. Before, such an element far down the content made the document taller than the viewport, and scrolling past the end of the content then scrolled the whole shell off screen. An absolutely positioned descendant of `AppDotted` with explicit insets now resolves them against `AppDotted` and scrolls with its content; one with a positioned ancestor of its own is unaffected.

  `AppBackground` now clips its content with `overflow: clip` instead of `overflow: hidden`. It looks the same, but it can no longer be scrolled programmatically, so focusing an element that overflows it, or jumping to an anchor there, leaves the shell in place.

- 772a2e0: A closed dialog `SidePanel` is now `display: none`, so none of its controls can take focus by Tab and it is no longer in the accessibility tree. Before, a closed panel was only moved off screen, so Tab could still reach its buttons and links after it closed.

  The panel still slides out when it closes, and it now also slides in when it is mounted with `isOpen` already true. Under `prefers-reduced-motion: reduce` it opens and closes without the slide. A pinned `SidePanel` is unchanged.

- 718f812: A dialog `SidePanel` now keeps the page behind it from scrolling. The dialog sets `overscroll-behavior: contain`, and its `::backdrop` sets `overflow: hidden` and `overscroll-behavior: contain`, as `Modal` already did. Wheeling over the backdrop, or past the end of `SidePanelBody`, no longer scrolls the page. Safari does not yet apply `overscroll-behavior` to a scroll container with nothing to scroll, so there the scroll still reaches the page.

  The dialog's height is now `100dvh` instead of `100vh`, so on a mobile browser whose toolbar shrinks the viewport, the bottom of the panel is no longer hidden under the toolbar. A pinned `SidePanel` is unchanged: it keeps `height: 100%` and leaves the scroll chain alone.

- 7a99662: A dialog `SidePanel` no longer extends past the viewport. On a screen narrower than its `size` preset, or than a resized width, the panel takes the full viewport width instead of cutting off its leading edge, and that includes the 320px floor of a resized width on a screen narrower than 320px. The dialog's border box is now capped at `max-width: 100%` with `box-sizing: border-box`. On a wider screen every preset paints at the same width as before. Without the package's CSS reset the panel's 1px border used to sit outside the preset's width, so the panel is now 1px narrower there. A pinned panel is unchanged.

## 0.29.0

### Minor Changes

- e7de906: `AppShell` now starts with a skip link, the first tab stop on every page and hidden until it has focus. Activating it moves focus to `<main>`, which gets a `useId()` id and `tabIndex={-1}`. Its text is the new `navigation.skipToContent` translation, `Skip to main content` in English.

  `RootComponent` takes three optional `ReactNode` slots: `beforeContent` and `afterContent` render on either side of `<main>`, outside it, and `navigationFooter` renders at the end of the navigation footer, after the theme and session controls. A slot left out renders nothing, and a navigation with no controls and no `navigationFooter` still renders no footer.

  `accessibility` in `design-system/tokens/commons.stylex` adds `visuallyHiddenUntilFocused`: the `visuallyHidden` box, revealed at its natural size while the element has focus. The skip link composes it.

### Patch Changes

- 837d74f: `ErrorDescriptive`'s warning badge now renders on the top-left corner of the illustration's laptop and bounces in place. It used to bounce clipped at the illustration's top-left corner. The badge is now filled with the `warning` colour token and its `!` with `warningText`, so the mark is visible. It no longer inherits `currentColor`, so unlike the rest of the illustration it does not follow the surrounding text colour. Under `prefers-reduced-motion: reduce` it still stays in place.
- 87d680f: A `Form` whose root fields mix a `tab` node with other nodes now has one scroll area, the fields list, instead of that list and the tab panel inside it. A `tab` node fills the form's height and scrolls inside only when it is the only node at the root. Any other `tab` node, beside other root nodes or nested inside a group, row or tab, is as tall as its open panel and scrolls with the fields around it.
- ffab43b: At the `compact` navigation size, the sidebar's collapse and expand icon is drawn at 12px instead of 10px, the size the `small` density uses, so the panel chevron stays legible in its `mini` button. The other densities are unchanged.
- d6c086a: A Navbar item with `type: 'button'` now sizes, aligns and takes its props the way a link item does. At the `mini` size a labelled button item used to keep the square `mini` box and clip its label. It now spans its row like a link item. Button and link items both align their label to the start, where a button item used to centre it.

  Every `ButtonProps` member that `NavbarButtonConfig` accepts now reaches the rendered `Button`, so `aria-pressed`, `id`, `title` and the other native attributes are no longer dropped. On both item types, the `aria-label`, `customStylex`, `isIconOnly`, `orientation`, `tooltipContent` and `tooltipPlacement` an item sets now win over what the Navbar derives. An item's `customStylex` applies after the Navbar's own style. An item that sets `isIconOnly` is drawn square, with a square list item, and named by its label, as a compact item already was. An item that sets `isIconOnly: false` in a compact Navbar keeps its label, and its list item is as wide as the label. Compact items render as before.

- a8825c7: The persist-cookie action (`@lcabrera/ui/routing/actions/persist-cookie.action`) now adds `Secure` to every cookie it sets, a deletion included, when the request came over HTTPS: `request.url` is `https:`, or the first `X-Forwarded-Proto` is `https`, as a proxy that ends TLS sends it. A plain-HTTP request with neither, such as development on `localhost`, still gets no `Secure`. There is no option to force it either way; a proxy that ends TLS without sending `X-Forwarded-Proto` should send it.

## 0.28.0

### Minor Changes

- 3acc4d1: The persist-cookie action (`@lcabrera/ui/routing/actions/persist-cookie.action`) now writes only the cookies this package builds, and refuses a request it used to accept.

  It answers `400`, and sets no cookie, when `entries` is not a JSON list of entries (it used to throw a `500`), when a cookie name is not one of the theme, language or global-settings cookies (with or without an `appId` prefix) or a table's `table-state-…` slice cookie, when a theme value is not `light`, `dark` or empty, when a settings or table value is not the package's versioned payload, when any value is longer than `MAX_COOKIE_ENTRY_VALUE_LENGTH`, and when `currentUrl` is not a path (one leading `/`, no `\`, no space or control character, no scheme, and not normalising to `//…`). A redirect's `Location` is now that relative path and query, where it used to be an absolute URL built from `request.url`.

  It answers `403` when `Sec-Fetch-Site` is anything but `same-origin`. Without that header, it answers `403` when the `Origin` host is not the request's host, read from `request.url`, `Host` or the first `X-Forwarded-Host`. The scheme is not compared, so a save behind a proxy that ends TLS still passes. A request with neither header is still accepted.

  A cookie of an app's own, saved through this action with `buildPersistCookieEntry`, is now refused; it needs an action of the app's own.

  An entry that only changes a query param no longer sets a cookie named `undefined`.

  `saveLanguagePreference` now posts `currentUrl` as the page's path and query rather than its full URL, so the action accepts it.

## 0.27.0

### Minor Changes

- b7a1594: Export `Checkbox` from the package root and from
  `@lcabrera/ui/components/Checkbox`. It keeps its props (`isChecked`,
  `isDisabled`, `isReadOnly`, `onChange`, `dataTestId`) and takes two more: an
  optional `label`, drawn beside the box and tied to it by `id`, or by a `useId`
  id when there is none, and `customStylex`, applied last to the box. It takes
  the native input attributes and `ref`. Without a label it renders exactly the
  box it rendered before.

  Export `ToggleSwitch` from the package root and from
  `@lcabrera/ui/components/ToggleSwitch`. It keeps its props and takes
  `customStylex`, applied last to the track, and its props type carries the
  input's `ref`.

  Add `Textarea`, exported from the package root and from
  `@lcabrera/ui/components/Textarea`. It renders one native `<textarea>` and
  takes `TextInput`'s optional visible `label`, `size` and `customStylex`, over
  the same field styles. Its height follows `rows` and the reader can resize it
  vertically; `size` sets its font size, padding and corner radius. It takes the
  native textarea attributes and `ref`, so it is uncontrolled with
  `defaultValue` and controlled with `value` and `onChange`. A `Form` field of
  type `textarea` now renders it, and looks as it did.

  Add `FileInput`, exported from the package root and from
  `@lcabrera/ui/components/FileInput`. It renders a native
  `<input type="file">` behind a button-styled label and lists the names of the
  chosen files beside it, back to the empty text when its form resets. It takes an optional visible `label`, `size` on the
  `Button` scale for the button (`sm` by default), `customStylex` applied last to
  the button, and the native input attributes such as `accept`, `multiple` and
  `name`, and `ref`. Its texts come from a new `fileInput` translation section
  (`choose`, `chooseMultiple` and `empty`), or from the `buttonLabel` and
  `emptyLabel` props. In a router `<Form>` with `encType='multipart/form-data'`
  the action reads the chosen files from the form data.

- 548f0da: `HelpGuide` takes `titleHeadingStylex`, which reaches each topic title's heading after its default styles, so a font size set there sizes the title. `titleStylex` still reaches the title's container, where only inherited properties such as the font family reach the heading. `Title` takes the matching `headingStylex`.

  The default English `navigation.opensInNewTab` text is now `'opens in a new tab'`. The hint always follows a label in parentheses, so a link reads "Docs (opens in a new tab)".

  The `FormPreview` footer gives its buttons one width and aligns them to the end of a wide dialog, and stacks them at full width on a narrow screen. The keep-editing action is an outlined button instead of a borderless one.

### Patch Changes

- c227d51: A `Button` or `NavLink` without an `icon` keeps its text at every width. The shared interactive label used to hide in any button 60px wide or narrower, and since the button was its own size container, a text-only button in a shrink-to-fit parent measured its padding alone, stayed under 60px and showed an empty box with no accessible name. The button is now a size container only when it has an icon, so a text-only one sizes to its label, and its label never collapses.

  A button or link with an icon still collapses to the icon in 60px or less, but the label is now visually hidden rather than `display: none`, so the control keeps the label as its accessible name.

  `FormPreview`'s page, language and screen options are each as wide as their label.

## 0.26.0

### Minor Changes

- 82ac63e: The `AppNavigation` header no longer shows the menu icon box beside the title. That box looked like a button but did nothing. With the navigation expanded, the header shows the title and the toggle. Collapsed, it shows only the toggle.

  The toggle now uses two new icons, `PanelLeftCloseIcon` and `PanelLeftOpenIcon`, in place of `MinimizeIcon` and `MaximizeIcon`. Each draws a sidebar with a chevron pointing the way it will move. Both are exported from `@lcabrera/ui/components/Icons`.

## 0.25.0

### Minor Changes

- 9708340: `createLanguageRedirectLoader`, from `@lcabrera/ui/server`, builds the loader of `/` for a site whose language is the first segment of the path. It redirects to `/<language>`: the language saved in the `<appId>-language` cookie, else the best one for `Accept-Language`, else the default language of a `definePagePaths` table from `@lcabrera/utils`. The redirect carries `Cache-Control: no-store` and `Vary: Accept-Language, Cookie`. It throws when it is created if a language of the table is not a language tag, so a table built by hand cannot send `/` to another site.

  `saveLanguagePreference({ appId, language })` saves the language a reader picks without any provider, so a page outside `AppProviders` can call it. It posts to the persist-cookie action with `keepalive`, and the server's answer sets the same `<appId>-language` cookie, so nothing writes `document.cookie` in the browser. `buildPersistCookieEntry` and `PERSIST_COOKIE_ACTION` are exported from the root barrel too, for a cookie of your own. The persist-cookie action is a route the app registers at `/_action/persist-cookie`; the README shows it.

### Patch Changes

- d5ecf17: `VirtualSelect` now honours `shouldShowLoadedCount`. It defaults to `true`, so a select that does not set it still shows the count. With `false`, the footer leaves out the loaded count, and a select without checkboxes (`mode='single'`) renders no footer at all.

  The list footer, in `VirtualSelect` and in a standalone `VirtualList`, is now the last row of the option list's bordered box, under a divider and on the list's background. It used to sit below that box on whatever was behind it, which in an open dropdown meant the transparent popover over the page.

- Updated dependencies [9708340]
  - @lcabrera/utils@0.6.0
  - @lcabrera/api@0.6.4

## 0.24.0

### Minor Changes

- bfe521a: Every new-tab link now separates its hint the same way and renders one `rel`.

  - The visually hidden hint after the link text now starts with a space and sits in parentheses, as the hint after an `aria-label` already did. `Book now` with the hint `opens in a new tab` reads `Book now (opens in a new tab)` in both. A hint that already starts with a space or carries its own parentheses gets them once.
  - `NavLink opensInNewTab`, and so `HelpLink` and the `SavedNotice` link, now render `rel="noopener noreferrer"` like `NewTabLink`, and a `rel` you pass is added after those two instead of replacing them. A link that must send the referrer sets `target` and `rel` on a `NavLink` without `opensInNewTab`.

- e50b1ae: Adds `FormPreview`, a dialog that shows the real page with a form's unsaved values, and `formPreviewMiddleware` with `formPreviewContext` in `@lcabrera/ui/server` for the route that renders it.

  - Pass the form's `FormData` as `formData` to open the dialog, and `undefined` to close it. The dialog posts every text entry into a named `iframe` at `getPath({ page, language })`, with the chosen page and language added as `preview-page` and `preview-language`. `frameName`, `pageFieldName` and `languageFieldName` rename them. File entries are not posted.
  - `pages`, `languages` and `screens` are toggles. Each shows only with two or more options, and the first option is chosen at the start. A screen's `width` sizes the frame and scales the page down to fit.
  - While `errors` has any entry, the dialog lists them in a warning `InfoBox` instead of the frame and posts nothing. `renderErrors` replaces the box.
  - The footer has keep editing and the `saveChoices`. Each choice submits the values with its `overrides` through the router, to `action` or the current route. The last choice is the primary button, and the choices are disabled while the router navigates. `shouldCloseOnSave` closes the dialog after a save and is off by default.
  - The texts come from the new `formPreview` translations section, and `labels` overrides them for one dialog. `customStylex` styles the dialog.
  - `formPreviewMiddleware` puts a POST's `FormData` on `formPreviewContext`, leaving the body readable, and holds `undefined` for any other method. It sets `X-Robots-Tag: noindex` on every response. Authorisation stays with the route's own guard, and the page needs `frame-ancestors 'self'`, which the default policy of `createSecurityHeadersMiddleware` already sends.

- 7cdb6b4: `HelpGuide` takes a StyleX style for each of its parts and lets you choose when the notes heading shows.

  - `indexStylex`, `indexListStylex`, `sectionStylex` and `titleStylex` style the box that holds the index, the index's list of links, each topic's section and each topic title's container. Each one applies after the defaults, and leaving one out changes nothing.
  - `notesHeading` takes `'always'` (the default, the same output as before), `'never'`, or `'withSteps'`, which heads a topic's notes only when the topic also has steps. The notes list renders in every case.
  - `HelpGuideNotesHeading` is exported from the root barrel.

### Patch Changes

- 2b457c0: `Form`: the fields list reserves no scroll bar gutter until its content has overflowed. In a page, or in a height-capped host that has not reached its cap, the fields now end where the footer's rule and last button end, on platforms whose scroll bars take space too. Once the list has overflowed it reserves the gutter on the inline end edge and keeps it while mounted, so the bar coming and going never resizes the fields. The server renders no gutter.
- 3675b36: The README now says how a table sorts a missing value: `null` and `undefined` sort after every value ascending and before them descending, while an empty string is text and sorts before other text.

## 0.23.0

### Minor Changes

- 6b7694f: `Table` takes `initialSorting`, a sort its own providers start with, typed against the row's keys. The matching header carries `aria-sort`, the column menu marks the direction, and the rows are sorted by it from the first render. It is read once, on mount: changing it later does not reset a sort the reader picked, clearing the sort returns the rows to the order they were given in, and `sortMode='single'` keeps its first key. A `Table` under `TableLayout` does not read it; the layout's `columnsState.sorting` is the sort.
- 2887ec7: A `Form` whose fields are not in a tab group now starts them and its footer buttons on the content edge of the element around it, the same edge as that element's own title or text. Before, the fields sat a scroll bar's width plus `spacing.xxs` inside that edge and the buttons `spacing.sm` inside it, so a form showed three different left edges. The fields list reserves its scroll bar gutter on the inline end edge only, so the start edge no longer moves in by a bar's width, and a bar that appears still does not resize the fields. Its `spacing.xxs` of inline focus-ring room is cancelled by an equal negative margin, and the footer has block padding only.

  A form whose only node is a tab group is different: its fields sit inside the tab panel's `spacing.sm` inset, so its footer keeps `spacing.sm` of inline padding and its first button stays in line with them.

  The ring room of a form without tabs now comes from the surrounding element's inline padding. Give that element at least `spacing.xxs` of inline padding. A `Modal` that holds such a form should keep its body's inline padding and turn off only the body's scrollbar gutter through `bodyStylex`. With no padding, the list overflows its container by `spacing.xxs` on each side.

- bc8e206: `HelpGuide` draws a help page from topic data, and `HelpLink` links to one of its topics.

  A `HelpTopic<TId>` has an `id`, which is its anchor, a `title`, and optionally an `intro`, ordered `steps`, `notes`, `questions` with their answers and a `link` to where the task is done. `TId` is the union of the topic ids, so a topic, a link or a check that names an id outside it is a type error.

  `HelpGuide` renders an index of in-page links to every topic, then one `section` per topic: the title as a heading at `headingLevel` (default `2`), the steps as an ordered list, the notes under a heading one level down, each question as a heading one level down with its answer, the topic's link and a link back to the index. `hasIndex={false}` leaves out the index and the links back to it, `indexId` sets its anchor (default `help-index`), and `renderers` replaces the intro, the content of a step or a note, a question or the link. `labels` overrides the texts for one guide, `customStylex` styles the root, and the other `div` attributes pass through.

  `HelpLink` is an inline `NavLink` to `${helpPath}#${topic}`. It opens in a new tab unless `opensInNewTab` is `false`, and its text is `children` or the `help.link` translation.

  `assertHelpTopicsExist({ ids, topics })` throws an `Error` that names each id in `ids` that no topic has, so a test can check that every help link resolves. It imports no test runner.

  The new texts are the `help` section of the translations, in English: `backToIndex`, `index`, `link` and `notes`.

  `Title` takes `level` 4, 5 and 6, which render `h4`–`h6` and size the `plain` variant one step down each; `TitleLevel` widens to `1 | 2 | 3 | 4 | 5 | 6`.

  Everything is exported from `@lcabrera/ui` and from `@lcabrera/ui/components/HelpGuide`.

- 116da7d: `NewTabLink` is a headless link that opens in a new tab, exported from the root barrel and from `@lcabrera/ui/components/NewTabLink`.

  - It renders a plain `<a>` with `target="_blank"` and `rel="noopener noreferrer"`, plus any extra `rel` values, and needs no theme, provider or router.
  - Its accessible name ends with a visually hidden hint: the `hint` prop, else the `navigation.opensInNewTab` translation, else the English default. With an `aria-label`, the hint is appended to it in parentheses.
  - `renderHint` replaces the hidden hint, and `customStylex` styles the anchor.
  - `NavLink`'s `opensInNewTab` now renders its hint and attributes through the same code, with the same output as before.

- ad9504e: Adds `SavedNotice`, a `role="status"` notice to show after a save. `InfoBox` now takes `customStylex`.

  - The message comes from the new `savedNotice.message` translation ("Saved."). Pass `message` to replace it.
  - With an `href`, an inline link opens the result in a new tab and carries the new-tab hint. Its label comes from the new `savedNotice.link` translation ("See the result"), and `linkLabel` replaces it. Without an `href` there is no link.
  - `tone` defaults to `success`. `actions` is a slot for your own controls, and `customStylex` styles the region.
  - Auto-dismiss is off by default. `shouldAutoDismiss` removes the notice after `dismissAfterMs` (5000 by default) and calls `onDismiss`. The focus never moves. While focus or the pointer is inside the notice, the timer stops, and it starts over in full when they leave.
  - `InfoBox` applies `customStylex` after its own styles, so an override wins over the tone.

## 0.22.0

### Minor Changes

- dddf9de: `ConfirmDialog`'s `description` accepts any `ReactNode`, and it is now the dialog's accessible description.

  - A string still renders as a paragraph. Any other node renders inside a `<div>`, so block content stays valid HTML.
  - The dialog's `aria-describedby` names the description, whether it is a string or a node, and is absent without one.
  - `Modal` takes an `aria-describedby` prop, passed to its `<dialog>`.

- dddf9de: `ConfirmDialog` can now submit a form.

  `submit` (`{ form?, name?, value? }`) renders the confirm button as `type="submit"` with those attributes, so it is the form's submitter and its name and value arrive with the form data. With `form` set to a form's `id`, the dialog does not have to sit inside that form. `onConfirm` still runs on the click, before the submission; the dialog closes when `isOpen` turns false, and must stay mounted until then.

  Without `submit` the confirm button stays `type="button"`, and every other prop behaves as before.

- d6cee21: `Table` takes `sortMode`. With `sortMode='single'`, the column picked last replaces the sort instead of becoming the next sort key, so the rows follow that column and only its header carries `aria-sort`. Clearing it leaves the table unsorted. The column menu, the column settings drawer and the table settings drawer all follow the mode; in the table settings drawer an added sort column replaces the listed one, and Sort by Column Order sorts by the first sortable column. `TableLayout` and `TableRouteView` take the same prop, and in single mode a sort that arrives with several keys, from `columnsState` or the URL, keeps only its first. The default, `'multiple'`, keeps the current behaviour. The type is `TableSortMode` in `@lcabrera/ui/components/Table/Table.types`.

### Patch Changes

- 7346ba7: `Form` now leaves space between the last field and the footer. Before, the footer's top border touched the last input, because the fields list had a gap between fields but none after the last one. The same edge cut off a focused field's focus ring: the list scrolls, and a scroll container clips whatever is drawn past its edges. The list now has block-end padding of `spacing.md`, and `spacing.xxs` at block-start and on both inline edges. That clears the widest ring a field control draws, which is a `2px` outline at a `2px` offset. A form whose only node is a tab group keeps the footer gap too, and each tab panel's fields get `spacing.xxs` of block padding, because the tabs scroll in a container around the panels and each panel sits flush against its top and bottom edges.
- @lcabrera/api@0.6.3
  - @lcabrera/utils@0.5.1

## 0.21.0

### Minor Changes

- a95dfb8: Every colour token now defaults to its built-in value: the light one, and the dark one on a device set to dark. Before, each defaulted to a custom property the package never set, so an app theme made with `stylex.createTheme(colors, {...})` left every token it did not name empty wherever the app applied it. Buttons lost their fill, the modal backdrop was transparent and modal titles were invisible. Such a theme now changes the tokens it names and keeps the built-in palette for the rest.

  `design-system/tokens/colors.stylex` also exports `lightTheme`, `darkTheme` and `systemTheme`, so an app can force a mode on part of the page. **If you set custom properties such as `--brand-primary` in your own CSS, move them.** They no longer reach any token, as `--brand-primary-text-active` already stopped doing. Pass the colours in `themeOverrides`, or in a `stylex.createTheme(colors, {...})`, instead.

- 56cafe1: `ConfirmDialog` is exported from `@lcabrera/ui/components/ConfirmDialog`. It focuses Cancel when it opens, so pressing Enter does not confirm a destructive action.

  `Modal` now works on a page without the package's `ThemeProvider`: its background then applies no theme and keeps the tokens an ancestor set. The dialog is named by its `title`, or by a new `aria-label` prop when it has none. A new `initialFocusRef` prop chooses the element that gets focus when it opens. Scrolling inside the dialog or over its backdrop no longer scrolls the page behind it, in browsers that apply `overscroll-behavior` to containers that cannot scroll.

  `AppBackground` outside a `ThemeProvider` renders with no theme where it used to throw.

  `Button` accepts a `ref` to its `<button>`, and so does each action of `ActionButtons`.

- 977e0f3: `NavLink` takes `opensInNewTab`. When set, the link gets `target="_blank"` and `rel="noopener"`, and a visually hidden hint is appended to its content, so a screen reader announces that the link opens a new tab. A `target` or `rel` you pass wins over these defaults. The hint is the new translations key `navigation.opensInNewTab`, `Opens in a new tab` in English; override it like any other text. A navbar link item takes the prop too. A link with an `aria-label`, such as a compact navbar item, announces the hint too: its label becomes `Label (Opens in a new tab)`.

  A `NavLink` whose `to` is an absolute URL on another origin is no longer marked as the current page or given the active style, with or without `isActive`, and its `prefetch` is `none`. On the server and while hydrating, where the page's origin is unknown, every absolute URL counts as another origin.

- 865b033: The primary `Button` now paints its `brandSecondary` fill under the gradient
  overlay. Before, the fill was replaced by a transparent background, so the only
  colour came from the overlay: a theme that set `gradientOpacitySecondary` to `0`
  got a see-through button with `brandSecondaryText` on the page, and a theme could
  not make the primary button its brand colour.

  The overlay now decorates the fill. It screens only the gradient over
  `brandSecondary`, without the page colour under it, so the default primary
  button is a deeper blue-violet than before in the light theme and a lighter one
  in the dark theme. At `gradientOpacitySecondary: '0'` it is a plain
  `brandSecondary` button. A `customStylex` background on a primary button now
  applies instead of being replaced.

- 8b7eb2c: `@lcabrera/ui/server` exports `createSecurityHeadersMiddleware`, a middleware for the root route. For each response it makes a new 16-byte nonce, sets it on `cspNonceContext`, and sends a `Content-Security-Policy` with the nonce in `script-src`, plus `Referrer-Policy`, `X-Content-Type-Options`, `X-Frame-Options` and `Permissions-Policy`. An HTML response gets `Cache-Control: no-store`; any other response keeps its own caching. A header the route already set is kept, except `Cache-Control` on HTML.

  `directives` replaces the sources of a directive and `extendDirectives` adds to them, while the other directives keep their defaults. `headers` adds or replaces headers, and `isDevelopment` adds `'unsafe-inline'` to `style-src` for a dev server that injects styles inline.

  The README's CSP section now uses the middleware. Its earlier example sent `Cache-Control: no-store` on every response, which overwrote the caching a resource route set on its own response. If you copied that example, send `no-store` on HTML responses only, or switch to the middleware.

### Patch Changes

- ef52dbe: A navbar link item now passes all of its router link props to the anchor, such as `target`, `rel`, `aria-label`, `state` and `prefetch`. Before, only `to` and `end` reached it, so an item meant to open in a new tab opened in the same one. An `aria-label` on the item wins over the label a compact navbar sets.
- @lcabrera/api@0.6.3
  - @lcabrera/utils@0.5.1

## 0.20.1

### Patch Changes

- 2267bbb: Moves the fallbacks for optional inputs in the Form's initial state, `GlobalSettingsProvider`, the table pinning, sizing, fold and details helpers and `createTableRouteLoader` into default parameters, and names the minus sign that number parsing accepts as a constant. Each of those inputs is typed without `null`, so nothing changes at runtime.
- Updated dependencies [2267bbb]
- Updated dependencies [2267bbb]
  - @lcabrera/api@0.6.3
  - @lcabrera/utils@0.5.1

## 0.20.0

### Minor Changes

- e305e56: A Form `number` or `currency` field no longer drops a decimal comma. It reads what is typed with the decimal mark of the app locale, so 45,5 in Spanish is 45.5, and a point too where the locale does not group thousands with one. Text that does not read as a number stops the submit and shows the new `form.notANumber` text, which an app can translate. The action receives the number written with a point while JavaScript runs.

  The field is now a text input with `inputMode="decimal"`, so it has no spin buttons and no `min`, `max` or `step` attributes; `clientValidation` still checks `min` and `max`. Its role is `textbox` rather than `spinbutton`, so a test that finds the field by role must change.

### Patch Changes

- da71909: Writes `Number.POSITIVE_INFINITY` in place of the global `Infinity` in the column order sort and the filter option helpers. The value is the same, so nothing changes at runtime.
- @lcabrera/api@0.6.2
  - @lcabrera/utils@0.5.0

## 0.19.0

### Minor Changes

- ee0c67d: `VirtualSelect` and `VirtualList` work with a keyboard and a screen reader, and
  every form field announces its error.

  **Breaking for selectors by role.** A list row was a `button` in a single select
  and a `checkbox` in a multi select. Both are now an `option` with
  `aria-selected`. A test that finds one needs the new role:

  ```ts
  // before
  screen.getByRole('button', { name: 'Shipped' });
  // after
  screen.getByRole('option', { name: 'Shipped' });
  ```

  Three more queries can change. The search box has the role `combobox` and is no
  longer inside the element with the role `listbox`. A select in a form is named by
  its field's label, so `getByRole('button', { name: 'Select...' })` becomes
  `getByRole('button', { name: 'Status' })`; its value is its description. A
  standalone `VirtualList` has the role `listbox`.

  - Arrow keys, Home, End, Enter and Escape work in the list, including a long one
    that renders only part of its rows. Closing returns the focus to the trigger.
    Delete or Backspace on the trigger clears a single value.
  - Opening a select with a mouse or the keyboard focuses its search box. Opening it
    with a finger does not.
  - A click on a form label focuses its select.
  - `VirtualSelect` takes `id`, `aria-labelledby`, `aria-describedby` and
    `aria-invalid`, for a label and an error drawn outside it.
  - Every form field sets `aria-invalid`, and `aria-describedby` points at its error
    or its description. `renderField` receives that id as `describedBy`.
  - A select no longer closes when something beside it scrolls. Only a scroll that
    moves its trigger closes it.
  - `Tag` takes a `labelId`.
  - The translations gain `select.listLabel`, the name of a list without a label. An
    app that types its own texts as `Translations` adds it.

- 83fc171: Dates, numbers and currency symbols follow the app's language, in tables, forms and charts, and so does the order of text that a table sorts in the browser. `RootComponent`, `AppProviders` and `TranslationsProvider` take `locale` for an app that needs another one than its language, such as language `en` with locale `en-GB`. `useLocale` gives the locale in use. A column's own locale still wins, then the table's, then the app's, then its language. An invalid or unsupported locale is skipped.

  **What changes for an app whose `language` is not `en`:** columns without a locale of their own, read-only form fields, the currency symbol of a form field, date headers of a grouped axis, and chart ticks, point names and data tables were in `en-US` or ISO format and are now in that language. To keep the old output of tables and forms, pass `locale="en-US"`; a chart then writes American dates instead of ISO ones.

  **What changes for every app:**

  - A `locale` in a table's `metaState` now reaches the ordinary cells. Before, only the group aggregates and the Details tab used it.
  - The Details tab of the table settings, the share of a total and the client-side text sort used the locale of the browser or the server. They now use the app's, which is `en-US` when nothing is set.
  - A custom cell renderer receives `locale` in its arguments. `TableCellRenderArgs` requires it, so code that builds those arguments itself, such as a test, has to add it.

  Sorting a large table in the browser is faster, because the rows share one collator.

- 56b4c05: A page now hydrates under a nonce-based `Content-Security-Policy`. `createHandleRequest` puts the nonce on the inline scripts React Router streams after the shell too. Before, they had none and the browser blocked them.

  `cspNonceContext` is exported from `@lcabrera/ui/server`. Set the nonce on it in a middleware of the root route and pass the loader's `context` to `getRootLoaderData`, and no request header is needed. A nonce set there wins over the `x-csp-nonce` header, which keeps working.

  `AppDocument` keeps the nonce the document was served with. Before, a client navigation replaced it with the nonce of a later response, which the policy of the page does not allow.

  An empty `x-csp-nonce` header now counts as no nonce.

- 7908106: The focus, hover and active colours of the built-in themes work.

  `borderFocus`, `brandPrimaryHover`, `brandPrimaryActive`, `brandSecondaryHover`,
  `brandSecondaryActive`, `errorHover`, `infoHover`, `successHover` and
  `warningHover` held values no browser accepts, so every style that used one was
  dropped. `brandPrimaryTextActive` had no value in the light theme. All ten are now
  plain colours.

  What you will see:

  - A keyboard user gets a focus ring on buttons, navigation links, inputs, selects,
    table filters and chart points. It is blue in the light theme and light blue in
    the dark one. Most of these had no ring before.
  - A focused text input has the ring with a mouse too, because browsers treat a text
    input that way. Its border used to turn to the text colour.
  - The ring of a tab panel and of a heatmap axis link is inside the element, so it is
    no longer cut off.
  - A focused `ToggleSwitch` has a 2px ring with a small gap around its track, where it
    had a 1px line that a table settings row cut off. Moving to a switch with the
    keyboard scrolls it fully into view.
  - The content of a `DraggableList` row is cut off only at its sides, so a focus ring
    inside it shows whole. A label that is too long still ends in an ellipsis.
  - The group around the filter buttons of a list (all, selected, unselected) no longer
    clips them and has no rounded corners of its own, so the ring of each button shows
    whole.
  - The components do not use the hover and active tokens themselves. Your own styles
    that use them now get a colour: a small step from the resting one, and a light
    tint for `brandPrimary` in the light theme, where the resting colour is
    transparent.
  - No control changes its colour or size at rest.

  If you pass `themeOverrides`, a token you name keeps your value, and one you leave
  out now has a visible colour. Set `borderFocus` if blue does not suit your palette,
  and set the hover and active tokens of every brand colour you changed.

  **If you set `--brand-primary-text-active`, change that.** The light theme read
  `brandPrimaryTextActive` from this CSS variable, and no longer does. Pass the colour as
  `brandPrimaryTextActive` in `themeOverrides` instead.

- 72eaa25: A failed submit of `Form` takes the reader to the first invalid field. The field gets the focus and scrolls to the middle of the form. A collapsed group or an inactive tab that holds it opens first.

  `serverErrors` that arrive after a submit do the same, once. If the reader changed a value while the request ran, the focus stays where they are typing. A form that first renders with `serverErrors` shows them and does not move the focus.

  A `custom` field takes part when it puts `fieldId` on an element that can take the focus. Without one, the form scrolls to the error and the focus stays where it was.

- b43422a: `cancelTo` of `Form` is optional. A form without it has a submit button only: no Cancel button, no discard dialog, and `cancelLabel` does nothing. A form with `cancelTo` is unchanged. The README now says what a form does when a request fails, with JavaScript off, with a hidden input, and how to show a message after sending.
- cfcaeab: `Table` takes `shouldFillHeight` for the static layout. The table then takes the height of its parent, the rows scroll inside it and the header stays in view. The scroll area is a Tab stop that scrolls with the arrow keys, Page Up, Page Down, Home and End, and a control that takes the focus is scrolled clear of the header. The area is named as the table is, and a table without a name uses the new text `table.scrollArea`. The title bar stays above the rows and the footer scrolls with them. The option does nothing in the virtual layout.

  Tables without the option look and behave as before.

- a81a883: `defaultTheme` takes `'system'`, on `RootComponent`, `AppProviders` and `ThemeProvider`. The page then follows the reader's device from the first paint, without JavaScript. The default is still `'light'`.

  `useTheme` also returns `preference`, which is `'light'`, `'dark'` or `'system'`, and `setPreference`. An explicit choice wins over the device and is saved. `setPreference('system')` removes the saved choice. `theme` and `isDarkMode` keep giving the mode on screen; under `system` they start as light and follow the device once the page has hydrated.

  `themeOverrides` takes a `system` theme next to `light` and `dark`. An app that already passes the other two and turns on `system` has to add it, or the built-in colours show.

  With `defaultTheme='system'` the theme button in the navigation goes through light, dark and system. Its new text is `navigation.systemMode`. In every other app the button works as before.

  `AppBackground` now sets `color-scheme`, so native controls and scrollbars are dark in the dark theme. Before, they were always light.

  An entry sent to the `persist-cookie` action with an empty value now removes that cookie. Before, the action skipped it.

- 72e2266: `Table` takes two new props, both on by default in the static and the virtual layout. `isStriped={false}` leaves out the striped background of every second row. `hasColumnLines={false}` leaves out the line each body and header cell draws to the column beside it, the edge line of a pinned column included. With both off, a table shows the lines between its rows only. `TableLayout` takes the same two names in `metaState`, and a value there wins over the prop of a `Table`.

  **Static tables now show the lines between their rows.** A table with `layout='static'` always had them in its styles, but a browser did not paint them. The line under the header, the line under a header band and the rule above a grand total show too. The virtual layout looks the same as before.

  `isStriped` in a table's meta state now decides whether the rows are striped. Before, `false` there changed only the table's `data-striped` attribute. It is optional now: without a value, the prop decides, and then the default, which is on.

  The Details tab of the table settings lists the column lines, with the new text `tableSettings.columnLines`.

- aed5282: `Tabs` takes `shouldFillHeight`, which is on by default. With `shouldFillHeight={false}` the tabs are as tall as the open panel and have no scroll area, so the page scrolls and no space is kept free for a scrollbar. Add `hasPadding: false` to a tab and its content lines up with the tab strip. Tabs without the new prop look the same as before.

### Patch Changes

- 6990dd2: A date cell now uses the `timeZone` and `timeStyle` of its column's `format.date`. Before, both were accepted and ignored. With `timeZone` set, a server and a browser in different zones write the same day, and `timeStyle` adds the time after the day. The minimum and maximum of a date column in a grouped table follow them too, and so does the formatted value a custom cell renderer receives.

  A column that already sets either option will look different after the upgrade. A column that sets neither is unchanged.

- d170243: The date filter of a table that filters in the browser now compares days. Before, it compared the cell's exact time with midnight UTC of the chosen day. So "equals" missed every value with a time of day, "between" dropped the last day after midnight, and "after" kept the rest of the chosen day.

  The day is the one the cell shows: in the `timeZone` of the column's `format.date`, or in the zone of the runtime without one. A column of days without a time, such as `2026-01-01`, filters as before. If your code sets a date filter whose value has a time, the filter now uses only its day.

  Filters that run on a server are not changed.

- ea41593: An invalid `Date` object now reads as a missing date. `parseDate` returns `undefined` for one, as it already did for text that is no date, and `formatDate` gives an empty string. Before, `formatDate` gave "Invalid Date", or threw a `RangeError` when `timeZone` was set. A table cell with such a value is empty.
- Updated dependencies [ea41593]
- Updated dependencies [83fc171]
  - @lcabrera/utils@0.5.0
  - @lcabrera/api@0.6.2

## 0.18.0

### Minor Changes

- 9c566f6: `RootComponent`, `AppProviders` and `ThemeProvider` take `themeOverrides`: a `stylex.createTheme` result, or a list of them, for the light mode, the dark mode or both. A theme may name only the tokens it changes; the others keep the value of the built-in theme for that mode. Without the prop nothing changes in how the app looks.

  `AppDocument` takes `lang`, the document language, which was always `en`. It still defaults to `en`.

  `AppBackground` now renders one more wrapping element, with `display: contents`, that carries the built-in theme.

  Text inputs and filter controls now use the `fontFamily` token. They kept the browser's own form font before.

- 9c566f6: `RootComponent` and `AppProviders` take `translations`, and `TranslationsProvider` is exported: an app can now replace the texts the components write themselves: the table and its drawers, the dropdowns, the form, the charts, the Settings page, the navigation, the breadcrumbs, the copy button, the JSON explorer, the error boundaries and the error notification. A text left out stays in English, and a text with a name or number in it is a function. Without the prop the texts are the same as before, apart from the density in the table's Details tab, which now reads "Compact" instead of "compact". `RootErrorBoundary` renders outside the app's providers, so wrap it in `TranslationsProvider` to translate it.

  `getRootLoaderData` takes `languages` and `defaultLanguage`, and returns the reader's `language`. `useLanguage` is exported: it gives that language, and saves another in a cookie. `AppDocument` uses it for `<html lang>` when `lang` is left out. Without the new options the language is `en`.

  Row and column menus grow to fit their longest item, up to 24rem. They were fixed at their minimum width and cut longer items off.

  Removed from `./components/Table/Table.constants`, because they held English texts the table no longer reads: `TABLE_GROUP_NO_AGGREGATE_LABEL`, `TABLE_GROUP_GRAND_TOTAL_LABEL`, `TABLE_GROUP_FILTERED_AGGREGATE_LABEL`, `TABLE_GROUP_SUBTOTAL_SUFFIX`, `TABLE_GROUP_KEY_APPLIED_LABEL`, `TABLE_GROUP_PERIOD_LABELS`, `TABLE_MEASURE_AGGREGATE_SCOPE_LABEL`, `TABLE_SHARE_OF_TOTAL_LABEL`, `TABLE_SHARE_OF_TOTAL_TOGGLE_LABEL` and `TABLE_SHARE_UNAVAILABLE_LABEL`.

- 3176304: `AppBackground` is exported, with its props type. It puts the app's theme and background on a page outside `AppShell`, such as a sign-in page.
- 3176304: `RootComponent`, `AppProviders` and `ThemeProvider` take `isThemeFixed`, for an app with one theme. The app stays on `defaultTheme`, the navigation has no theme button, and a theme saved earlier is ignored. `useTheme` returns it too, and its `setTheme` and `toggleTheme` then do nothing. Without it nothing changes.
- 3176304: `renderField` of a custom form field receives `fieldId`, the id the field's label points at. Put it on the control, and a click on the label focuses it and a screen reader announces it.
- 3176304: A text, email, password or textarea field in a form takes `autoComplete`, for example `'username'` or `'current-password'`. With it, browsers and password managers can fill the field. Without it nothing changes: a single-line input still asks them not to.
- d435962: Below 768px, `AppShell` and `RootComponent` show the navigation as a bar at the top with a menu button. The menu drops down from the bar, over the page, with the links, the theme button and the log-out button. It closes on its button, on Escape, on a click outside and on a page change. Before, the open navigation covered a phone screen and left the page no width. From 768px nothing changes.

### Patch Changes

- 9c566f6: Draw the tick of a form's checkbox inside its box. The wrapper took the full width of the field, so the tick landed in the middle of the row.
- 3176304: A form field's error, from the browser or from the server, goes away when the reader changes that field. It stayed until the next submit. Errors on other fields stay.
- 3176304: A field group in a form keeps its full height when the form is taller than the space it has. The group was squeezed and cut its own fields off; the form now scrolls.
- 3176304: The fields of a form row go below each other when the row is narrower than 26rem, as on a phone. They stayed side by side and became too narrow to read. A wider row looks the same as before.
- 9c566f6: The active navigation link is readable in the light theme, where it was white on a transparent fill. It now uses `brandPrimaryBackground` and `brandPrimaryCardText` in both themes, and its border uses `brandPrimaryCardText`, so it still stands out in a theme whose `brandPrimaryBackground` matches the navigation. Links in `MarkdownRenderer` and the focus rings of radio options, tabs, switches and draggable rows use `brandPrimaryCardText` too: `brandPrimary` is transparent in the light theme and close to the background in the dark one.
- 3176304: The theme and log-out buttons in the open navigation show their label at the compact and small sizes too. They were as wide as their icon and hid it.
- 9c566f6: The log-out button in the open navigation, at the medium and large sizes, shows its icon and label again. It had shrunk to a few pixels and cut both off.
- 3176304: The README says how to import the CSS reset when StyleX writes its styles in CSS layers: `@import '@lcabrera/ui/design-system/reset.css' layer(reset);`. Outside a layer the reset wins over the components' own margins and paddings.
- 3176304: The dropdown button uses the `fontFamily` token, like the text inputs. It kept the browser's own button font before.
- @lcabrera/api@0.6.1
  - @lcabrera/utils@0.4.0

## 0.17.0

### Minor Changes

- 519721f: The table body grid now packs its rows at the top (`align-content: start`). It has a fixed height, and while a server-rendered page was still being parsed, the rows received so far were stretched across that height and then jumped into place, which counted as layout shift.

  `stylexCssHref` is now optional on `AppDocument` and `createHandleRequest`. Link the app stylesheet from a route `links` descriptor with `precedence` instead. Without the href, production renders no second stylesheet link and sends no hand-built preload header. `createHandleRequest` now forwards the `Link` header React reports through `onHeaders`, which names a `precedence` stylesheet when the shell is still waiting on data.

  A workspace `devkit` creates no longer ships an empty `stylex.css`: StyleX output lands in `index.css`, which `root.links.ts` links with `precedence: 'default'`.

### Patch Changes

- fdfb8b1: The `info` cell tone now pairs its fill with dark text. White text on that fill measured 2.7:1, below the WCAG AA 4.5:1 that body text needs. The `infoText` colour token changes in both themes, and `info` itself is unchanged. A column with `isHeaderHidden` now keeps its `label` as visually hidden text, so its `columnheader` has an accessible name and assistive technology can associate the cells beneath it. Before this change the header was empty, including the row-actions column's.

## 0.16.0

### Minor Changes

- d558e7c: `TableGridRow<TData>` is exported from `./components/Table/Table.types`. It is the row a grouped grid renders: either a data row with no `tableGroup` field, or a `TableGroupRow` that carries none of the data row's fields. Checking `row.tableGroup === undefined` narrows it to the data arm. A grid that groups rows no longer has to declare the union itself.

### Patch Changes

- 2aff7bc: Types that only their own module's declarations use are no longer exported from that module. These are argument and option types, prop-value unions and return types. No entry point in `exports` named any of them, so nothing a consumer can import changes, and the public API surface is identical.
- @lcabrera/api@0.6.1
  - @lcabrera/utils@0.4.0

## 0.15.0

### Minor Changes

- 5156280: Three optional members whose type allowed `undefined` now accept only defined values: `NavbarLinkConfig['variant']` and `Sorting['direction']` (reached through `SortingState`) in `@lcabrera/ui`, and `TableLoaderPageArgs['totalsPlacement']` in `@lcabrera/server`. The defined values each member accepts are unchanged. A consumer compiling with `exactOptionalPropertyTypes` can no longer pass an explicit `undefined` to any of them. Leave the member out instead.

### Patch Changes

- d7852c8: Two Table helpers are rewritten to satisfy `eslint-plugin-unicorn` 80. The actions popover's open-above check loses a clause that could never decide the result: it now opens above when the space below is short and there is more space above than below, which is what it did before. The empty-state notice builds its title with one conditional instead of two return objects. Neither changes behaviour.
- @lcabrera/api@0.6.1
  - @lcabrera/utils@0.4.0

## 0.14.0

### Minor Changes

- d8c3790: `Heatmap`, `LineChart` and `TrendSparkline` take reader settings, the way `Table` does: a settings button opens a side panel, and Accept applies what the reader staged. The settings last for the life of the chart; nothing is persisted.

  Each chart offers only the settings it can draw:

  - `Heatmap`: density (cell size), column labels (every label, every 2nd or every 5th), the legend, and the data table shown as a visible table.
  - `LineChart`: density (plot height), points (`auto`, every point, or linked points only), axis ticks on a numeric axis, the legend past one series, marker labels when there are markers, and the visible data table.
  - `TrendSparkline`: density (height), and the line between points on a points chart.

  New props on all three: `density` sets the level the chart opens at, using the four `Table` levels (`dense`, `compact`, `comfortable`, `spacious`), and `features={{ settings: false }}` draws the chart without the button. `cellSize` and `height` now give the size at `compact`, which is the default level, so a chart that sets neither prop renders at the size it did before. The new types `ChartDensity` and `ChartFeatures` are exported from the package root.

  **This is the breaking part:** settings are on by default, so every chart now draws a settings button: above a `Heatmap` or `LineChart`, beside a `TrendSparkline`. Pass `features={{ settings: false }}` where a chart sits inside another component, such as a table cell, to keep the previous output.

  With settings on, the props behind a setting are read once, on the first render, to seed what the panel opens with: `density` on all three; `points` and `hasMarkerLabels` on `LineChart`; `isConnected` on `TrendSparkline`. A later change to one of them does not reach the chart, because the reader's choice stands for the life of the chart. A chart you drive from your own state should pass `features={{ settings: false }}`, which applies its props on every render. The panel also decides which settings to offer from the first render: a `LineChart` first drawn with no markers offers no marker-labels switch, and markers added later are labelled as `hasMarkerLabels` asks.

- f7fa33a: **Breaking:** `Table` no longer takes `caption`. A table has one title, `title`: it names the `<table>` in both layouts and shows in the title bar when the toolbar is on. Replace `caption='…'` with `title='…'`, and add `features={{ toolbar: true }}` to a static table whose title should be visible. The new `titleLevel` prop sets the title bar heading's level (2 unless set), so a table under a section heading can sit one level below it. `caption` took a `ReactNode` and `title` takes a `string`, so a caption holding elements (a badge, a link) becomes its text in `title`, and the elements move outside the `Table`.

  `Table` renders the same header row in both layouts: the label on one line, cut with an ellipsis, with its column menu beside it. In the static layout the label no longer wraps or sets the column's width: the column takes its width from its cells and its `width`, `minWidth` and `maxWidth`, and a column that declares no `minWidth` is never narrower than the minimum width the virtual layout uses. In both layouts that default minimum now yields to a smaller declared `maxWidth`: a column with `maxWidth: 40` starts, resizes and pins at 40 instead of being held at the default.

  A single-mode `VirtualSelect` keeps a long selected label on one line, cut with an ellipsis, with its chevron beside it. Before, the label took its full text width, pushed the chevron onto a second line and made the trigger taller than the controls next to it.

### Patch Changes

- 6f21a96: The `toolbar` variant of `Title` uses less block padding at each `size`, so a sized title bar stays close to the table's row heights. Each step now adds 4px, 8px, 12px or 16px above and below its content (it was 12px, 24px, 32px and 48px). A `Title` without a `size` keeps the 24px block padding it had before. A table's title bar sets its size from the title bar density, so it gets shorter at every level.
- @lcabrera/api@0.6.1
  - @lcabrera/utils@0.4.0

## 0.13.0

### Minor Changes

- 6ddd0e6: Add the `backdropBlur` token group to `design-system/tokens/base.stylex`, with
  one entry, `floating` (`blur(10px)`), for small panels that float over content.

  The table actions popover, used by the column header and row action menus, now
  blurs what is behind it with `backdropBlur.floating` in place of the glass
  panel's heavier filter, so the grid stays faintly readable through an open
  menu; the panel's fill colour is unchanged. The tooltip moves to the same token,
  so its blur goes from 8px to 10px.

- ff0ba88: `Breadcrumbs` writes its separator as `/`, with a space on each side, so the trail's `textContent` reads as it is drawn: `Home / Projects / Reports` rather than `Home/Projects/Reports`. Code or snapshots that read the trail's text will see the spaces. The separator stays `aria-hidden` and unselectable, and the flex gap still sets the spacing on screen.
- ff0ba88: `Heatmap` and `LineChart` now render their root as a `<figure>` instead of a `<div>`, named through `aria-labelledby` by the title the plot already draws. A chart, its axis labels, its legend and its links now sit inside one named figure, and the accessibility tree gains a `figure` for each chart. Markup that selects the root by element name, snapshots of the rendered output and queries by role will see the change. No new id is generated: the figure points at the same `<title>` id the plot or grid uses. The root keeps its layout, with the figure's default margin reset to zero.
- 213bdea: Add `Heatmap`, exported from the package root and from
  `@lcabrera/ui/components/Heatmap`, with the `HeatmapAxisItem`, `HeatmapCell`,
  `HeatmapLegendItem`, `HeatmapPattern`, `HeatmapProps` and `HeatmapScale` types.
  It draws a value across two dimensions from `rows`, `columns` and a flat array
  of `cells` that a loader can return as it is. A position with no cell is drawn
  as an empty, dashed outline, and a cell whose row or column is not on an axis is
  not drawn.

  `scale` is `{ kind: 'tone' }` by default, which fills a cell with its `tone`, or
  `{ kind: 'sequential', domain }`, which mixes two colour tokens at the place of
  `value` in the domain, clamped to its ends. Under a sequential scale a cell
  without a finite `value` falls back to its `tone`. A cell's `pattern` (`hatch` or
  `dots`) is painted over its fill, and `legend` lists swatches using the same
  patterns; a sequential scale adds a ramp between its two domain values, so colour
  is never the only signal. `hasDataTable` adds a visually hidden table of every
  position, which holds no links.

  The chart is one SVG sized by `cellSize`, with its cells as `rect`s in one group
  and each pattern defined once, with ids from `useId`. It reads no size and uses
  no effect, so the server and the client render the same markup. With no linked
  cell the SVG is `role="img"`, named by `title` and described by `description`. A
  cell with `to` hides the SVG from the accessibility tree and lays an HTML
  `role="grid"` table over it with the same name and description: that cell holds a
  router `Link` named by its `label`, every other cell is named by its `title`, and
  the links share one tab stop that moves with the arrow keys, `Home`, `End`,
  `PageUp` and `PageDown`, and with `Ctrl` or `Cmd` plus `Home` or `End`, skipping
  any cell without a link. A row or column label with `to` is a router `Link` too.
  Only a `to` needs a router context.

- ff0ba88: `LineChart` takes an optional `hasMarkerLabels`. Set to `false`, it does not render the list of marker labels above the plot, and each marker stays named by its dashed line's `<title>`. Leave it out, or set it to `true`, and the labels render as before.
- cd45409: Add `LineChart`, exported from the package root and from
  `@lcabrera/ui/components/LineChart`. It draws one or more series of
  `{ x, y }` points, where `x` is a number or a `Date` and a `null` `y` leaves a
  gap the line does not bridge. A series can carry a `band` of `lower` and
  `upper` bounds, shaded behind its line; the chart computes no statistic, so the
  bounds are the caller's. `isDashed` dashes a series and `tone` colours it, and
  a series without a tone takes the next palette tone. `markers` draw a dashed
  vertical line at an `x`, labelled above the plot and linked when the marker has
  `to`.

  `xAxis` and `yAxis` take a `label`, a `domain`, `ticks` and a `format`. A
  `domain` narrower than the data clips the line and band and drops the dots and
  links outside it; the data table still lists every point. Without these the domain spans every point, band and marker and the ticks are nice
  values. On a date axis the step follows the span, from milliseconds through
  hours and days up to months and years, and the default format adds the UTC time
  to any date that is not at midnight, so a sub-day axis has distinct labels. `points`
  chooses which points get a dot: `auto` draws a linked point, a toned point, or
  every point of a short series; `always` draws every point; `never` draws only
  the linked ones, so a link is always reachable. A linked dot is a router `Link`
  in an HTML list over the plot, named by the point's `label`, or by its series
  and formatted values. A point's `tone` is a `ChartTone`. A series
  longer than the plot is wide is thinned with largest-triangle-three-buckets.

  The chart is a single SVG with a `viewBox` and `preserveAspectRatio="none"`,
  with non-scaling strokes and its text in HTML placed by percentage, so it
  measures nothing and renders the same markup on the server and the client.
  The SVG is `role="img"`, named by `title` and described by `description`,
  and holds nothing interactive. More than one series adds a legend, and
  `hasDataTable` adds a visually hidden table of every point. Colours come from
  the theme tokens.

- d573896: `NavLink` takes an optional `isActive`. When it is set, it decides
  `aria-current` and the active style in place of the router's match, which
  compares only the pathname: a row of links to `?view=a` and `?view=b` on one
  page all match it, so without the override every one of them reads as the
  current page. A link with the override set never takes the pending style,
  because the router's pending match compares the same pathname and would mark
  every such link pending at once. Unset, the router decides both as before.

  `Table` sets every cell of a `number` or `currency` column in tabular figures,
  so the digits line up from row to row. That includes a `render` cell, which
  still takes its alignment from `align` and not from the `dataType`.

- b79a39c: A route's `handle.breadcrumb` may return a list of `BreadcrumbItem`s as well as
  one. `useRouteBreadcrumbs()`, and a `PageHeader` given no `breadcrumbs`, spread
  the list in place, in order, between the items of the routes around it, and an
  empty list adds nothing. A route declared as a sibling of the page its trail
  starts from, rather than as its child, has no parent route to supply that step;
  it can now name the whole trail from its own handle. A handle that returns one
  item behaves as before, so `BreadcrumbHandle` only widens.
- d6967de: Status text now uses the wash foreground. `StatusBadge`, `InfoBox`, `Text` with
  an `error`, `info`, `success` or `warning` tone, `FormFieldChrome`'s error
  message and required marker, the status dismiss buttons in `NotificationItem`
  and the yes/no badges in the Table's column details drew their text with
  `errorText`, `infoText`, `successText` or `warningText`. Those tokens are white,
  the foreground for a solid status fill, so on the pale `*Background` wash or the
  page they measured about 1.1:1 in the light theme. They now use the matching
  `*CardText` token and reach WCAG AA (4.5:1) in both themes, except the
  `NotificationItem` dismiss buttons. Those sit on a gradient that runs toward the
  solid status colour, and they reach 4.5:1 only on the base `surfacePrimary`; on
  the gradient their contrast is not measured and can be lower (tracked in #1612).

  A new `infoCardText` token completes the set: `oklch(40% 0.07 230)` in the light
  theme and `oklch(91% 0.05 230)` in the dark one.

  The dark theme's `*CardText` tokens are lighter. A translucent wash laid over
  one of the lighter dark surfaces, such as `surfaceElevated`, comes out lighter
  than over the page, and there the old values fell below 4.5:1: `errorCardText`
  measured 4.09:1 and `warningCardText` 4.26:1, and `successCardText` was lower
  still. The new dark values are `errorCardText` `oklch(91% 0.04 25)` (was
  `oklch(87.1% 0.068 25.8)`), `warningCardText` `oklch(91% 0.075 80)` (was
  `oklch(88% 0.09 80)`) and `successCardText` `oklch(91% 0.06 160)` (was
  `oklch(85% 0.07 160)`). Over `surfaceElevated` the four dark tokens now measure
  between 4.67:1 and 4.79:1 on their washes, and every other surface measures
  higher. `Card`'s error, success and warning variants use these tokens, so they
  are lighter in the dark theme too.

  Components that draw on a solid status fill keep the white `*Text` tokens: the
  `error`, `success` and `warning` button variants, the `danger-ghost` hover, and
  the Table cell badge tones.

  This is a minor release for two reasons. `infoCardText` is a new key on the
  exported `colors` var group. And a theme override changes what it reaches. A
  theme that sets `errorText`, `infoText`, `successText` or `warningText` no
  longer colours the status text of `StatusBadge`, `InfoBox`, `Text`,
  `FormFieldChrome`, the `NotificationItem` dismiss buttons or the column-details
  badges; to restyle that text, set the matching `*CardText` token instead. An
  override of a `*Text` token still reaches the solid-fill components above.

- 19818b7: The table settings panel gains a **Display** tab, after Details, holding the
  column-width presets, the row density and a new header density control. General
  keeps only the clear and reset actions.

  Each density group leads with a default option named for the level it falls
  back to. Choosing it clears the table's own level, which the panel could not do
  before. The header level is persisted in the UI-flags cookie beside the row
  level.

  Settings gains a **Table Display** tab with a default row density and a default
  header density. A table resolves each level in this order: its own setting, its
  `density` / `headerDensity` prop, the Global Settings default, then `compact`
  (rows) or the row level (header). A table rendered without a
  `GlobalSettingsProvider` resolves as if no default were set.

  **Breaking for a consumer that builds `GlobalSettingsState` by hand**, for
  example to pass `initialSettings` or `globalSettings`: the type has a new
  required `tableDisplay` member. Add `tableDisplay: {}` to keep today's
  behaviour. `TableSettingsTabRole` gains `'display'`, so an exhaustive `switch`
  over it needs a new case.

- e03ef98: `Table` density now has four levels: `'dense' | 'compact' | 'comfortable' | 'spacious'`. Each level sets the row height (24, 32, 40 and 48px), the body font (`fontSizeXs`, `fontSizeSm`, `fontSizeSm`, `fontSizeMd`) and the cell inline padding (`spacing.xxs`, `spacing.xs`, `spacing.sm`, `spacing.md`). The header font is `fontSizeXs` at `dense` and `fontSizeSm` at every other level, and the header band stays one step below the header: `fontSizeXs` at every level, the smallest size there is, so at `dense` it matches the header. `TABLE_DENSITY_SCALE` holds each level's row height and token names in one exported table.

  - `Table` takes `density` and `headerDensity` props for both data sources. They set the level when the meta state holds none. A level in the meta state, whether passed in or chosen in the settings drawer, wins over them.
  - `headerDensity` sets the header row's level on its own and defaults to `density`. A named header level sets the header row's height even when the meta state holds a `rowHeight`.
  - The level gives the default row height, and the virtualizer and the rows read that same value. A `rowHeight` set in the meta state still wins.
  - The table settings drawer lists all four levels. A choice is staged with the drawer's other settings: Accept applies it and Cancel drops it. An accepted level is written to the UI-flags cookie, so a route table renders it again on reload.
  - Cells no longer set their own padding or font size. They read StyleX variables that `<table>` sets from the level, and whose defaults are the `compact` values, so a cell rendered outside a table falls back to `compact` rather than to no size at all.

  The one visible change to a table that keeps the default `compact` level: cell inline padding goes from a fixed `6px` to `spacing.xs`. Row height, body font and the `fontSizeSm` header stay as they were.

  A meta state saved with `density: 'comfortable'` loads unchanged, with no migration, and now renders at 40px instead of 32px with `spacing.sm` padding. Set `compact` to keep the old look.

  `TableChromeState.density` and `TableChromeState.rowHeight` are now optional, and `getInitialMetaState` leaves both unset, so the density and the `Table` props can resolve them. Code that reads either field from a meta state should expect `undefined`. Code that switches on `TableDensity` exhaustively must handle `dense` and `spacious`.

- 1b7f920: `Table` gains a static layout for short read-only tables, feature switches for its chrome, column alignment and width, and a caption and footer.

  - `layout='static'` renders every row with no virtualization. The table is as tall as its rows, so it renders inside a parent with no height. It renders `role="table"` with the normal tab order and no roving focus, so a link in a cell is one Tab stop. A row is at least its density's row height and grows to fit a taller cell. A tree of group rows renders flat, every row shown, with nothing that folds. `layout` defaults to `'virtual'`, which is unchanged.
  - `features` switches the chrome: `toolbar` (the title bar), `settings` (the settings button and its drawers), `columnMenu` and `resize`. Each unset switch is on in the virtual layout and off in the static one. With all four off, a `Table` that mounts its own providers mounts no filter, global-settings or notification provider.
  - A column takes `align` (`'start'`, `'center'` or `'end'`), which wins over the alignment its `dataType` gives and applies to a `render` cell too, and `width`: a starting width in pixels, or `'fill'` for the width the other columns leave. In the static layout a column with no `width` sizes to its content.
  - `caption` renders as the table's `<caption>`, and `footer` as one `<tfoot>` row spanning every column, in either layout.
  - Fixed: the `<table>` props and `customStylex` a `Table` was given were typed but never reached the rendered `<table>`. They now do in both layouts, along with a `ref`. In the virtual layout, `onFocus`, `onBlur` and `onKeyDown` run together with the grid's own handlers, the consumer's first. Some props do not pass through: `role` in either layout, because the layout decides it (`table`, or `grid` and `treegrid`); `tabIndex` and `aria-rowcount` in the virtual layout, because the grid owns its roving tab stop and row count; and `className` and `style` in either layout, which the table's own styles replace, so style the table through `customStylex`.

  New types: `TableLayoutMode`, `TableFeatures` and `TableColumnAlign`. `isFlexWrapperEnabled` now defaults to off in the static layout.

- 3494802: The title bar above a `Table` gets a density level of its own. `titleDensity`
  on `Table` sets it, and a table resolves it the same way it resolves
  `headerDensity`: its own setting, the prop, the Global Settings default, then
  the row level.

  **A table whose rows are not `compact` now gets a matching title bar.** A
  `dense` table's title bar is shorter than before and a `spacious` one's is
  taller. A `compact` table, the default, looks the same. To keep the old title
  bar on a table with a different row level, pass `titleDensity='compact'`.

  `Title` gains `size` (`'sm'`, `'md'`, `'lg'` or `'xl'`, default `'md'`), which
  sets the `toolbar` variant's padding and title size. `'md'` is the size it had
  before. The `plain` variant ignores it. `TitleSize` is exported.

  The table settings panel's Display tab and the Settings page's Table Display tab
  group the three levels under one **Density** heading as Rows, Column headers and
  Title bar, replacing the "Row Density" and "Header Density" labels. The panel
  leaves out Title bar when the table has no title bar. Column header levels are
  now described by height ("24px tall"), and title bar levels by name only. The
  title bar level is persisted in the UI-flags cookie beside the other two, and
  `GlobalTableDisplayPreferences` gains `titleDensity`.

- d573896: `TrendSparkline` takes an optional `emptyRole`, `'group'` or `'img'`. A chart
  with nothing to draw used to leave the accessibility tree; with `emptyRole` set
  it keeps that role, named by its `label`, so a row of charts announces every
  chart even when one series has no points. Unset, an empty chart is hidden as
  before.
- dd2e715: `TrendSparkline` is drawn on the `@lcabrera/utils` chart geometry and gains a
  points mode. Pass `points` instead of `values` to draw one dot per point,
  coloured from the point's `tone` or else the chart's. A point with `to` renders
  as a router `Link` named by its `label`, or by its value when it has none, and
  a chart with a linked dot takes the `group` role so the links stay reachable.
  Points sit on a scale that starts at zero. A value that is not finite is a
  gap: it draws no dot, the line breaks there, and the scale is taken from the
  finite values only, in either mode. `max` fixes the top of the scale in
  either mode and holds a higher value at the top edge; a `max` that is not above
  the bottom of the scale gives a one-unit scale from the bottom in both modes, and on a points chart
  `isConnected={false}` leaves the dots unjoined. A chart takes either `values` or `points`:
  `TrendSparklineProps` is a union, so passing both, or neither, is a type error,
  and so is `isConnected` on a values chart.

  A `values` chart draws the same line as before, but as a `<path>` rather than a
  `<polyline>`, so a stylesheet that targets `polyline` inside the chart no longer
  matches. `TrendSparkline` and its `TrendPoint`, `TrendSparklineProps` and
  `TrendSparklineTone` types
  are also exported from the package root.

- 8bdf652: Add `Breadcrumbs`, `useRouteBreadcrumbs()` and `PageHeader`, and give `NavLink` an `inline` text-link variant.

  `Breadcrumbs` takes `items` (`{ label, to? }`) and an optional `label` for its landmark (default `'Breadcrumb'`). It renders a `nav` holding an `ol`. An earlier item with a `to` is a router `Link`, an earlier item without one is text, and the last item is always text with `aria-current='page'`. The separator between items is `aria-hidden`. An empty trail renders nothing. It needs a mounted router.

  `useRouteBreadcrumbs()` builds the same items from the matched routes. A route opts in by exporting `handle = { breadcrumb: (match) => ({ label, to }) }`, typed by `BreadcrumbHandle` (generic over the route's loader data). Routes with no `breadcrumb` are skipped; a handle created with `Object.create(null)` is read like any other object. It reads `useMatches()`, so it needs a data router.

  `PageHeader` takes `title`, `breadcrumbs`, `breadcrumbLabel`, `description` and `actions`, and renders the breadcrumbs (their landmark named by `breadcrumbLabel`), one plain level-1 `Title` with the actions beside it, and the description as secondary `Text`. A description of `0` or `0n` renders; `undefined`, `null`, a boolean or `''` renders none. With no `breadcrumbs` it uses `useRouteBreadcrumbs()`, which needs a data router; explicit `breadcrumbs` need only a router. It never sets the document title, which stays with each route's `meta` export.

  `NavLink` takes `variant='inline'` for a link in running text: brand-tinted text that takes the surrounding font and is underlined at rest, so it is not told apart from body text by colour alone. The underline thickens on hover and focus-visible. It has no button padding or border, a semibold active state with a thicker underline, and a dotted-underline pending state. Its text and focus colour is `brandPrimaryCardText`. `size` and `orientation` do not apply to it. `isIconOnly` cannot be combined with it, because an inline link's text is its accessible name; passing both is a type error. It still wraps the router's `NavLink`, so `prefetch` (default `'intent'`), `viewTransition`, `reloadDocument` and `state` pass through. The other variants are unchanged.

  `Breadcrumbs`, `PageHeader`, `useRouteBreadcrumbs` and the `BreadcrumbHandle`, `BreadcrumbItem`, `BreadcrumbsProps`, `NavLinkProps`, `NavLinkVariant` and `PageHeaderProps` types are exported from the package root. The new `./components/Breadcrumbs` and `./components/PageHeader` subpaths export them as well, and `./components/NavLink` now exports `NavLinkProps` and `NavLinkVariant`.

  The test utilities under `src/utils/tests/` no longer ship in the package, except `./utils/tests/mockDialogElement.util`, which is a published subpath.

  `NavLinkProps` no longer declares `isActive`. The prop was never implemented: a value passed in reached the router's `NavLink` and was ignored. It is removed before `NavLinkProps` is first exported, so its removal breaks no consumer.

- b391354: Add `Select`, `TextInput` and `DescriptionList`, and export `Card`, `InfoBox`,
  `Tag` and `Tooltip`. Each is exported from the package root and from its own
  `@lcabrera/ui/components/<Name>` subpath; `TrendSparkline` already was.

  `Select` and `TextInput` each render one native element and take its
  attributes and `ref`. Give them a `name` and a `defaultValue` and a router
  `<Form method="get">` submits them before hydration as well as after, with no
  value held in state. `Select` takes `options` of `{ value, label }`. Both take
  an optional visible `label`, tied to the control by a `useId` id unless you
  pass `id`, a `size` on the `Button` scale, and `customStylex`, which is applied
  last. Their sizes come from `controlSizeVariants`, a new export of
  `@lcabrera/ui/design-system/tokens/commons.stylex`. It shares each size's
  height, font size and border radius with `sizeVariants`, so a control and a
  `Button` of the same size line up; only the padding differs.

  `VirtualSelect` takes `name` and `label`. With `name` it renders one hidden
  input per selected value, so a form submits its selection once the page is
  hydrated. `label` draws a visible label that names the trigger.

  `DescriptionList` renders `items` of `{ term, value }` as `dt` and `dd` pairs in
  a `dl`. `layout` is `grid` (the default) or `inline`, and a value can be any
  React node.

  `InfoBox` takes `tone` (`neutral`, the default, or `info`, `success`, `warning`
  or `error`) and passes `role` and the other `div` attributes through. `Tag`'s
  `onRemove` is optional, and without it the chip has no remove button.

- 5e7563f: Add `Text`, a typography primitive, and give `Title` heading levels and a plain variant.

  `Text` renders a `p` by default, or a `span`, `div`, `label`, `figcaption`, `dt` or `dd` through `as`. `size` (`xs`, `sm`, `md`, `lg`; default `md`), `tone` (`primary`, `secondary`, `tertiary`, `error`, `info`, `success`, `warning`; default `primary`) and `weight` (`normal`, `medium`, `semibold`, `bold`) each map to a typography or colour token. `isMono` switches to the monospace family, `isTabular` turns on tabular figures, and `customStylex` is applied last. `Text` takes the native attributes of the element `as` names, so `<Text as='label' htmlFor='…'>` labels its control, and an attribute the element does not have is a type error. It takes no `className` or `style`: StyleX owns them, and `customStylex` is the override.

  `Title` takes `level` (`1`, `2` or `3`; default `2`) and `variant` (`toolbar`, the default, or `plain`). The defaults render the same `h2` toolbar heading as before. `plain` drops the padding, the bottom border and both gradients, and sizes the heading from its level: `fontSize2xl` bold at 1, `fontSizeLg` semibold at 2, `fontSizeMd` semibold at 3. `Title` now passes the `div` props it receives, such as `id`, `aria-*` and `data-*` attributes and event handlers, to its container instead of dropping them.

  Type-level change to `Title`: `TitleProps` no longer accepts `className` or `style`. Neither ever reached the rendered element, and StyleX governs both, so passing one is now a compile error instead of a silent no-op. Use `customStylex` to restyle a `Title`.

  Both components, with their prop and variant types (`TextElement`, `TextProps`, `TextSize`, `TextTone`, `TextWeight`, `TitleLevel`, `TitleProps`, `TitleVariant`), are exported from the package root and from the new `./components/Text` and `./components/Title` subpaths.

- 6ddd0e6: `VirtualSelect` takes a `placement` prop, `'auto' | 'bottom' | 'top'`, for the
  side its floating list opens on. `'bottom'` and `'top'` fix the side; with
  little room on it, the list keeps a few rows' height rather than shrinking to
  nothing, and moves over its own trigger to stay inside the viewport. `'auto'`,
  the default, opens below and flips above only when the list does not fit below
  and the room there cannot show a few rows.

  On either side the list now shrinks to the room left in the viewport and
  scrolls, where before it kept its full height and flipped above whenever it did
  not fit below. A select in the lower half of a drawer or form now opens below
  it, as long as there is room for a few rows.

  `VirtualList` sizes its scroll area to its loaded options up to
  `listMaxHeight`, where before it always took the full `listMaxHeight`. A short
  list no longer leaves an empty band under its last option. The height counts
  every loaded option rather than the ones a search or filter mode leaves, so
  filtering never changes it. No call site needs to change.

  `VirtualList` draws its search box and option list as one bordered group with
  no gap between them. `VirtualSelect` joins its trigger to the top of that
  group whenever the list sits below it, always-open or floating, so trigger,
  search box and list read as a single box with rounded outer corners. A floating
  list that opens above keeps a gap, since the list footer sits next to the
  trigger on that side. The trigger's corner radius matches the list's.

  `VirtualList` option rows are now exactly the row height its virtualization
  assumes, 36px. They used to take their height from padding and content and
  came out taller, so a short list showed a scrollbar it did not need.

  An empty multi `VirtualSelect` trigger now lines up exactly like a single one.
  With a selection, it keeps its tags on one row at the trigger's
  usual height, collapsing the rest into the `+N more` badge, so selecting and
  clearing options no longer changes the trigger's height. The number of tags
  shown no longer drops by one each time the trigger is measured again.

  `VirtualSelect` takes an `attachedEdge` prop, `'top' | 'bottom'`, for a select
  stacked flush against another control: the trigger squares that edge, and on
  `bottom` drops its border so the control below draws the dividing line. A
  table filter whose value is picked from an option list now draws its operator
  select and that list as one box, with no gap between them.

### Patch Changes

- 72493d7: Every icon now renders through the shared `IconBase` svg wrapper. Icons drawn
  on a 16×16, 12×12 or 10×10 grid pass their own `viewBox` and default `size`,
  and clear the wrapper's stroke defaults so their markup is unchanged. Each
  icon's rendered attributes and children are the same as before.
- 0e73ab9: The light theme's `textSecondary` is now `lab(44 20 -30)`, opaque, in place of the translucent `lab(45 20 -30 / 0.8)`. The old value measured 3.47:1 on `backgroundPrimary` and lower on `backgroundSecondary` and `backgroundTertiary`, below the 4.5:1 WCAG AA asks of body text. The new one clears 4.5:1 on all three.

  This is a visible change: secondary text in the light theme is slightly darker, and it no longer lets the surface beneath it show through. The dark theme's `textSecondary` already passed and is unchanged. A theme that overrides `textSecondary` is not affected.

- df191ec: A column's `cell` renderer now keeps drawing a row's real value while the table
  is loading. It used to be skipped for every row in the loading state, so a
  reload with rows already on screen showed the plain default (a badge became
  text) and the cell changed shape when loading ended. Placeholder cells, whose
  value is empty, still take the default path.
- b79a39c: In `Table`'s static layout a header label now wraps onto more lines instead of
  being cut off with an ellipsis. A static column sizes to its content, so a
  label wider than the column's values used to set the column's width; it now
  breaks, and the header row grows to fit, the way a static body row grows with
  its cells. The virtual layout still keeps each header label to one line.
- 19bf0d0: Bring `textTertiary` to WCAG AA in both themes, at 4.5:1 on the background tokens,
  `surfaceSecondary` and `surfaceElevated`, because it colours `Text` with `tone='tertiary'` and
  table header band labels. The light value was also far outside the sRGB gamut and
  is now a neutral. Every other literal `oklch()` or `lab()` theme token outside
  sRGB moves to the colour an sRGB display already painted for it, within three
  8-bit levels per channel: `info` in both themes, light `successCardText` and
  `warningCardText`, dark `brandPrimaryCardText`, `brandPrimaryTextActive` and
  `errorCardText`. A wide-gamut display loses the extra saturation those tokens
  had there.
- Updated dependencies [dd2e715]
  - @lcabrera/utils@0.4.0
  - @lcabrera/api@0.6.1

## 0.12.0

### Minor Changes

- 674fbf2: A grid connects to a Postgres table by naming it.

  `@lcabrera/server`:

  - `createTablePageReader` needs only `primaryKey` and `target` (schema, table, columns). `defaultLimit`, `fallbackSort`, `groupMaxRows` and `maxLimit` are now optional, defaulting to 50 rows, the primary key ascending, 5000 grouped rows and a 1000-row ceiling. A new optional `pagePath` names where the page route is mounted.
  - The reader also returns `pageLoader`, the `({ request }) => Response` handler for that page route, and `source`, the description of the table that `@lcabrera/ui`'s `createTableRouteLoader` takes.
  - `table-page/to-refused-table-page.util` is exported, for a handler that calls `parseTablePageParams` itself.
  - `createTablePageLoader`'s `resolvePageRead` and `createTableLoaderReads`'s `reader.selectGroupingCapabilities` are now typed by the new `TablePageReadResolution` and `TableGroupingCapabilities` types instead of through `TablePageReader`. They accept the same values.

  `@lcabrera/ui`:

  - `createTableRouteLoader` takes `source` in place of `fetchPage`, `tableName`, `schemaName` and `resolveGroupingCapabilities`. The source's capabilities go into `metaState` under the route's own `meta`, and its `pagePath` becomes `metaState.pagePath`. Passing both `source` and `fetchPage` is a type error. A loader that passes `fetchPage` is unchanged.
  - `TableRouteView`'s `fetchPage` prop and `useTableRoutePage`'s `fetchPage` argument are optional. Without them, the next page is fetched from `metaState.pagePath`. If there is no path either, `onLoadMore` is `undefined` and the grid shows one page. Code that calls `useTableRoutePage(...).onLoadMore` directly now has to handle `undefined`.
  - `TableMetaState` gains an optional `pagePath`.

- 4a3a5ac: `TableQueryRefusalReason` and the reason record that `readRefusedError` checks against now carry the reasons a `query-refused` response can name for a join or a filter on a grouped result: `join-allowlist-missing`, `join-relations-missing`, `join-not-declared`, `join-ambiguous`, `join-kind-unsupported`, `join-alias-taken`, `join-source-unknown`, `keyset-unique-column-joined`, `projected-alias-too-long`, `group-filter-grouping-unsupported`, `group-filter-column-axis`, `group-filter-alias-unknown` and `group-filter-operator-unsupported`. Before this, such a response was not recognised as a refusal. A `dataErrorSelector` or other code that switches over `TableQueryRefusalReason` exhaustively has new cases to handle.
- 6740c78: `TableResponseError` gains a `query-refused` member carrying a `reason` from the new `TableQueryRefusalReason` (`column-not-allowed`, `keyset-sort-missing`, `keyset-cursor-mismatch`, `keyset-sort-not-unique`, `keyset-unique-value-missing`). It mirrors the `query-refused` member `@lcabrera/server` adds to `SerializableDbError`, so a refusal a server returns reaches the grid as itself instead of as `unexpected`.

  Breaking for callers: a `switch` over `TableResponseError['kind']` that handles every member must handle `query-refused`.

- abe9f7d: The `react` and `react-dom` peer ranges rise from `^19.0.0` to `^19.2.0`. The package imports `Activity` and `useEffectEvent` from `react`, and React exports neither before 19.2.0, so under the old range a project on React 19.0 or 19.1 installed without a warning and then hit an undefined import at runtime. A project on React 19.2.0 or later needs no change; one on an earlier 19.x release now gets a peer-dependency warning at install and must upgrade `react` and `react-dom` to 19.2.0 or later.
- 25997cd: `Table` renders from an array of rows or a promise, with or without a router, and `StaticTable` is removed.

  - `Table` requires `columns` and takes one data input, `response`. `response` is a value or a promise of one. A promise shows the table's skeleton until it resolves. An array given with no `dataSelector` is the rows themselves. `Table` infers no columns; `inferTableColumnsFromJson` is a helper you can call and pass in.
  - **Breaking:** a caller that rendered `Table` without `columns` now gets a type error.
  - **Breaking:** the data props are typed as one of two shapes. With `dataSelector`, `response` is a value or a promise of the shape it reads, and `dataTotalSelector`, `dataErrorSelector` and `onLoadMore` may accompany it. Without `dataSelector`, `response` is an array of rows or a promise of one, and those three props are not accepted. `TableLayoutProps` pairs `dataPromise` with its selectors the same way. A selector given an array of rows, or a non-array response with no selector, is now a type error instead of a runtime throw or an empty grid.
  - `TableProps` no longer carries `hasMore` and `isLoadingMore`, which `Table` never read.
  - Outside a `TableLayout`, a `Table` holding rows in memory mounts its own table providers, so inside another grid it still renders its own columns and keeps its own state. Under `TableLayout`, it uses the layout's providers and persistence. A `Table` read through selectors mounts them only when none are above it. In both cases the notification and global-settings providers are added if missing.
  - Outside a `TableLayout`, rows are held in memory and sorted and filtered in the browser, whether they came as an array or through a `dataSelector`. There, the table writes nothing to a cookie or a URL for them, and none of their interactions needs a router mounted.
  - Persistence now comes from `TableLayout` only. The layout provides one cookie submitter each for table state, column sizing and UI flags, and the persist actions read them from context. Under `TableLayout`, a sort, filter or column change persists as before. Elsewhere it applies in memory and nothing is submitted.
  - The empty state offers Retry only under `TableLayout`, where there is a loader to revalidate.
  - `Table` is exported from the root barrel.
  - `StaticTable` is removed. It was never on the root barrel or an `exports` subpath, so only a deep import reached it. Render `Table` with `columns` and `response={rows}` instead.
  - `react-router` remains a required peer because the package's modules import it. A `Table` given an array of rows does not need a router mounted.

### Patch Changes

- c617990: `getCurrencySymbol` now builds its `Intl.NumberFormat` in a private helper that takes the locale and currency as parameters. The resolved symbol is still cached per `locale:currency` key, a rejected currency code still falls back to the code itself, and the returned values are unchanged.
- 3bc60bc: The column header menu's Pin Left, Pin Right and Clear Pinning items are now rendered by one internal component instead of three copies that took the same props. The items look and behave as before: Pin Left and Pin Right still toggle and report `aria-pressed`, and Clear Pinning stays disabled until the column is pinned. No export changed.
- bd573b5: `resolveFromCacheOrFetch` and the `createPaginatedFetchActionMocks` test helper check a cached prefetch promise against `undefined` instead of testing its truthiness. Behaviour is unchanged.
- c1faee8: Internal modules no longer export bindings that nothing outside their own file imports. No subpath named in any package's `exports` changes, and every published entry point keeps the same surface.

  - `@lcabrera/devkit`: the internal git runner that throws on failure is now `runGitOrThrow`, so its name says how it differs from `@lcabrera/repo-standards`' `runGit`, which returns `undefined` on failure. The peer-status constants, the profile-flag literal and two closure-artifact predicates are module-private.
  - `@lcabrera/repo-standards`: the finding formatters behind `repo-verify-conflict-markers` and `repo-verify-departed-names` are `formatConflictMarker` and `formatDepartedName`. Several module-level constants and helpers are module-private, and `conformance-triggers.cjs` no longer exports `MINIMUM_DESCRIPTION_WORDS`. That file is not one of the package's `exports` subpaths.
  - `@lcabrera/eslint-plugin`: `ruleDocsUrl` is private to `create-rule.ts`; rule documentation URLs are unchanged.
  - `@lcabrera/ui`: internal Table barrels stop re-exporting a selector, a fold utility and three types that every caller imports from the defining file, and the unused `DesignSystemStyle` type is gone. None of them was reachable from the package's public entry points.

- aeb37b7: `useNotifyOnError` no longer raises a notification while the error it is given is `undefined`; it notifies when an error arrives and again when the error's identity changes. Effects across the package now depend only on the values they read: the table actions menu, the tab strip, the notification corners, the table's group-expansion pruning and the table config provider's column re-derivation keep their behaviour, except that the tab strip re-scrolls to the active tab when that tab's index changes rather than whenever the tab count changes, and its overflow follows the resize observer alone.
- Updated dependencies [8adcd2c]
- Updated dependencies [05f2b74]
  - @lcabrera/api@0.6.0
  - @lcabrera/utils@0.3.0

## 0.11.0

### Minor Changes

- 4bf2cc6: `ThemeProvider` now applies `defaultTheme` only when `initialTheme` is `undefined`. Before, it also fell back to `defaultTheme` when `initialTheme` was `null`.

  **This is the breaking part:** a caller that passes `initialTheme={null}`, which the `ThemeMode | undefined` type does not admit but plain JavaScript can, now starts with a `null` theme instead of `defaultTheme`. Pass `undefined`, or leave the prop out, to get `defaultTheme`. Every value the type admits behaves as before.

### Patch Changes

- Updated dependencies [4bf2cc6]
  - @lcabrera/utils@0.2.3
  - @lcabrera/api@0.5.1

## 0.10.0

### Minor Changes

- 7aec942: A column can now say how its cells look, in data a loader can send. `TableColumn.cell` takes a call, `{ kind, params }`, with no function in it, so it crosses the loader boundary the way `filterOptionsDescriptor` does.

  The client runs a call only after checking it. It looks the `kind` up among the registered renderers and validates `params` against that renderer's [Standard Schema](https://standardschema.dev). If the kind is not registered, the params fail validation, or the validator answers asynchronously, the cell renders its `dataType` default, and a development build warns once per column.

  - **Built-in renderers.** `badge` puts the formatted value in a pill and picks its tone from `rules`, an ordered list of `{ gte?, lt?, equals?, tone }` where the first match wins, falling back to `fallbackTone`. Both params are optional: with no `rules` the pill takes `fallbackTone`, which defaults to `neutral`. `delta` shows `▲`, `▼` or `±` and the absolute value, rounded to `precision` decimals and toned by `increase`, `decrease` or `unchanged` (defaults `success`, `error`, `neutral`). `text` draws the formatted value; `monospace: true` sets a fixed-width font and `weight: 'bold'` a bold one.
  - **Your own renderers.** `TableLayout` and `Table` take `cellRenderers`, merged over the built-ins by `kind`, so you can replace a built-in as well as add a kind. A renderer's `params` is any Standard Schema, from Zod, Valibot, ArkType or one you write. This package adds no validator dependency.
  - **Colours are tone names.** `success`, `warning`, `error`, `info` and `neutral` follow the theme tokens. A `cellPalette` defines any other name, or redefines a built-in one, with a light pair and a dark pair of CSS colours. It can come from the loader as `columnsState.cellPalette` (`createTableRouteLoader` takes a `cellPalette` option), and from a `cellPalette` prop on `TableLayout` or `Table`, which wins. A tone found nowhere, or an entry with an invalid colour, renders as `neutral`.

  New types in `./components/Table/Table.types`: `TableCellCall`, `TableCellRenderer`, `TableCellRenderArgs`, `TableCellPalette`, `TableCellPaletteEntry`, `TableCellToneColors`, `StandardSchemaV1`, `StandardSchemaV1Issue` and `StandardSchemaV1Result`. `TableColumnsStateInput` gains an optional `cellPalette`. Nothing existing changes. `render` still works and takes precedence over `cell`.

### Patch Changes

- 1dfa518: The package's own build now declares `@babel/core` 7 as a dev dependency, and `@babel/preset-typescript` moves to the same major. `vite-plugin-babel` peers on `@babel/core` 7 while the version 8 preset peers on `@babel/core` 8, so with neither declared one peer was always unmet and which one depended on how the lockfile happened to resolve.

  The README's Vite example now passes the version 7 preset options, `{ allExtensions: true, allowDeclareFields: true, isTSX: true }`, in place of `ignoreExtensions` and the `jsx` parser plugin. Under `@babel/core` 7, the version `vite-plugin-babel` requires, the old example fails to parse JSX in the package source. `allowDeclareFields` keeps a class field declared without an initializer, as the version 8 preset does by default. The shipped source is unchanged.

- @lcabrera/api@0.5.0
  - @lcabrera/utils@0.2.2

## 0.9.0

### Minor Changes

- 955f68d: Adds `TableGroupDetailsView`, the view of a route that opens one group's rows. It renders a dialog titled by the loader's locked filters around a `TableRouteView`, passes the URL's group token to every page `fetchPage` reads, and on close returns to `closePath` without the group or the nested view state. A fetcher from `createPaginatedFetcher` can be passed as `fetchPage` directly.

  Fixes a sort, filter or totals placement chosen from a menu that closes as it submits. The redirect that carries the new state was dropped, so the loader never ran again and the rows stayed where they were. `TableLayout` now keeps the table's persistence fetchers mounted for as long as the table is.

  Fixes a server process exiting on an unhandled rejection when a table route loader failed. When the grouping-capability or locked-filter resolution rejected, the page read already started was left with no handler, and its rejection took the process down. The loader still fails with the resolver's error.

  Fixes infinite scroll losing its pages when anything above the table re-rendered. `TableDataProvider` reset its store whenever the `dataState` object changed identity, and `Table` builds a new one on every render, so a re-render with the same response threw away every page loaded since and the next scroll asked for the same pages again. The store is now replaced only when the response's rows, error, loading flags or total change.

### Patch Changes

- d423f4c: A grid body cell carries its column key, and the scroll container and its sentinel are addressable, so a consumer can target one column's cells and drive scroll without depending on rendered text.
- d423f4c: Closing the settings panel no longer cancels the request that stores a grid query change. The write that records the closed panel travels on that same request. A later write of that same closed flag is skipped, so it cannot abort the reload onto the updated filters, sorting, or grouping.
- Updated dependencies [955f68d]
- Updated dependencies [f9bc801]
  - @lcabrera/api@0.5.0

## 0.8.1

### Patch Changes

- bf8f45e: The settings drawer's column clear, now labelled "Clear Order, Visibility &
  Pinning", empties the staged column order and pinning along with visibility.
  It used to restore the pinning the table had applied, so it reverted instead of
  clearing. "Clear All" now empties pinning the same way. Static columns, such as
  the actions column, stay pinned. The reset actions still
  restore the applied state.

  "Order by Sorting" now works when no custom column order is staged. It used to
  move only columns already listed in the staged order, so with the declared
  order it did nothing.

- cca4035: The settings drawer's Grouping tab drops the body's horizontal inset, so its
  nested Group Keys / Aggregates / Advanced strip lines up with the drawer's own
  tab strip. The Clear Grouping and Reset Grouping footer keeps its inset, the
  same as the footer in every other tab.
  - @lcabrera/api@0.4.2
  - @lcabrera/utils@0.2.2

## 0.8.0

### Minor Changes

- 29c562b: A grouped read can name a column axis: distinct values become `FILTER`
  aggregates, the ceiling comes from the caller, and a set past that ceiling is
  refused as `column-axis-too-wide`. A `countDistinct` that expansion would emit
  more than once is refused.
- b6035fc: The grouping settings now separate their three subjects into sub-tabs, and the
  top-level Advanced tab is gone.

  The Grouping tab paints its own strip — **Group Keys**, **Aggregates**,
  **Advanced** — so configuring the dimensions a read groups by no longer means
  scrolling past the measures it aggregates. Advanced holds the totals mode and the
  totals position, and is painted only when one of the two can render: a locked,
  non-rollup grouping shows two sub-tabs.

  The settings drawer's own strip is now General, Columns, Filters, Sorting,
  Grouping, Details.

  **Breaking, for a consumer that names the tab role.** `TableSettingsTabRole` no
  longer includes `'advanced'`. Code that writes that role — a stored tab order, a
  literal in a test, an exhaustive switch over the union — stops compiling and
  should drop it. A stored order that names it needs no migration: the value is
  sanitised on read, so the name is dropped and the remaining roles keep their
  positions. A reader whose last-selected tab was `advanced` lands on the first tab
  once, and one click corrects it.

  `Tabs` takes an optional `label` for the tab strip's accessible name, defaulting
  to what it used to hardcode. Pass it wherever a page paints more than one strip:
  two `tablist` elements sharing a name are ambiguous to a screen reader and to a
  role query alike.

- 27e4ff6: A tab can decline the tab body's horizontal inset, and the grouping settings
  clear and reset each of their subjects on its own.

  `TabItem` takes an optional `hasPadding`. It defaults to `true`, so every
  existing tab paints the inset it painted before. Setting it to `false` drops the
  inset for that panel alone, which is what a nested tab strip needs: the parent
  already inset its body once, and the reader was paying for it twice in a panel
  that has little width to spare. The inset moves from the shared scroll container
  onto each panel to make that possible; the container keeps its scrollbar gutter.

  The Grouping tab's three sub-tabs declare it, so their content is inset once by
  the drawer tab that holds them. The opt-out belongs on the nested strip rather
  than on the drawer tab: a drawer tab's inset also positions its section header,
  its footer toolbar and any nested tab strip, none of which the nested panels put
  back.

  **Group keys and aggregates can now be cleared and reset independently.** The
  pair in each sub-tab header acts on that sub-tab's subject, and the pair in the
  footer still acts on the whole grouping. Periods travel with the keys and shares
  travel with the aggregates, so a scoped action carries the state that depends on
  it. Each scoped clear is disabled while its own subject is empty, and a locked
  grouping offers none of them.

  Every scoped action goes through the same reducer the unscoped pair uses, so
  none of them can stage a grouping the table would refuse. That is what decides
  the two asymmetries below; they are the grouping model, not these actions.

  Clearing the group keys clears the aggregates too. The grouping state has no
  representation for a measure with no key to measure over, and the reducer
  collapses the whole grouping when the last key goes. The reverse does not hold:
  clearing the aggregates leaves the keys alone.

  Resetting the aggregates does nothing while no group key is staged, for the same
  reason. Resetting the group keys puts back the mode they were applied with when
  the draft has no keys of its own, so clearing the keys and resetting them
  round-trips a rollup grouping instead of flattening it.

  `Clear Grouping` is now offered whenever either subject holds something, rather
  than only when a group key does; it previously sat disabled while aggregates
  were staged against no key.

- 557c8a1: A grouped read can name a column axis on the grouping envelope. Derived
  columns use the emitted alias as the column key and the axis value as the
  header; an empty axis emits no measure columns. A malformed axis, or one
  that is also a row key, drops the whole grouping payload.
- 349d23d: Double-clicking a `SidePanel`'s splitter now resets the panel to the width it
  opens at, matching the gesture the grid's column splitter already answers.

  `SidePanel` takes a new optional `onWidthReset`. It fires on a double-click of
  the splitter, and the consumer answers by dropping the width it stored rather
  than by writing a number — that is what lets the panel paint from its `size`
  variant again. Writing the band's floor instead would park every panel at the
  same width whatever size it was opened at, which is why the callback carries no
  number to write.

  A consumer that passes no `onWidthReset` is unaffected: the handler returns
  before touching the event, so a double-click stays an ordinary pair of clicks.

  The settings drawers pass it, so a reader who has dragged either one wider can
  put it back and it stays put — the cleared width is persisted, not just applied
  to the open panel.

  **A resize gesture that never moved the pointer now commits nothing.** Both
  splitters — the panel's and a grid column's — committed the width they started at
  on every mouse-up, so a plain click persisted a value the reader had not changed.
  A double-click is two of those, which made the new reset write the old width twice
  before dropping it. The end state was always right; the writes were not. Nothing
  about a real drag changes.

  `Enter` on the focused splitter resets it too, so the gesture is not pointer-only.
  The splitter is a focusable `role='separator'`, so a reader who resized it with
  the arrows or Home/End can undo that from the keyboard rather than being left with
  a width they cannot put back. Arrow and Home/End handling is unchanged, and a
  consumer that passes no `onWidthReset` sees `Enter` fall through untouched.

- d698c54: Split the grid's meta snapshot into capability and chrome types, and keep the
  grouping query on the grouping store — including totals placement — so a chrome
  patch cannot name a group key. Filter-options and load-more failures write
  `TableResponseError` on the store that fetched, not a string on meta.

### Patch Changes

- fba91ed: Drop a persisted or URL-borne column key that is no longer in the column set,
  and refuse a settings cookie whose JSON is not an object.
- a2314eb: Sync a store provider from a later snapshot of the same instance, and abort an
  initial list fetch when the provider unmounts so a closed list cannot write the
  next open's first page.
- 6c52aa7: A pinned table cell is opaque again, so the columns scrolling underneath it no
  longer show through.

  The previous release made a pinned body cell inherit its row's background so it
  would pick up a group or subtotal row's tint. That reasoning missed which token
  an ordinary row paints: `surfacePrimary` carries alpha in both themes, and it is
  the glass surface the design intends. A pinned cell wearing it is see-through,
  and a pinned cell is precisely the one the unpinned cells scroll beneath — so
  their text was legible on top of it, on every row the stripe did not tint.

  Pinned cells take an opaque surface again. Nothing else about pinning changes,
  and cells still refuse to shrink under flex.

  The tint that motivated the change is not restored by other means. A row tint
  that is itself translucent cannot make an opaque cell, so matching the two needs
  the tint passed to the cell as its own opaque colour rather than inherited.

- aae85ce: Stop a grid's cells from shrinking, which was making pinned columns overlap and
  lose their borders once the grid scrolled sideways.

  A row is a flex container and every cell is a flex item, but no cell declared
  `flexShrink: 0`. A cell whose width has been committed — by a drag, a preset, or
  the width band a grouped grid applies — could therefore be squeezed back toward
  its minimum whenever the row's columns totalled more than the viewport. That is
  the same condition that produces the horizontal scrollbar, so the squeeze arrived
  exactly when the reader scrolled.

  The sticky offset of each pinned column is derived from its declared width, so a
  squeezed pinned cell left the next one anchored where the first no longer ended.
  Pinned columns drew on top of one another and the covered cell's right border
  disappeared under its neighbour. Group-key columns showed it first because a
  grouped grid pins every one of them.

  **A striped row now paints a background on every row, not only even ones.** Its
  `backgroundColor` named the `:nth-child(even)` case alone, and StyleX merges by
  property rather than by condition — so the rule replaced the row's plain
  background outright and an odd row carried no `background-color` at all. Nothing
  showed, because the surface behind it matched. It matters now: a pinned cell
  inherits its row's background instead of always painting the plain surface, so it
  carries the same tint as the rest of a group, subtotal or grand-total row rather
  than leaving a seam where the pinned columns end — and inheriting a transparent
  background would have let the scrolled columns show through the pinned ones.

  The two table cell style modules no longer re-export the shared skeleton token
  under a local name; their components read it from the design-system tokens
  directly. Nothing published changes — neither module is reachable through this
  package's `exports`.

## 0.7.0

### Minor Changes

- 4f31059: The table settings panel gains an **Advanced** tab, and the General tab goes back
  to being one thing. General holds a clear and a reset for each part of the
  table's query state and nothing else, including the Grouping pair it was missing;
  that pair renders only where the route declared `isGroupingEnabled`. Totals
  position leaves General and the totals mode leaves the Grouping tab, so Grouping
  is dimensions and measures. Both land in Advanced, which is registered only where it
  has something to render: each of its two controls carries its own guard, so a
  locked preset outside `rollup` would otherwise paint an empty tab. The General
  tab's Grouping heading is gated the same way, since `GroupingSectionToolbar`
  renders nothing under a locked preset.

  **The settings tab order is now a global preference and no longer a per-table
  one.** The Settings page gains a **Table Panel** tab holding the drag list,
  written to `tablePanel.settingsTabOrder` in the global-settings cookie on Accept.
  The drag inside the table drawer is gone, along with `useSetTableSettingsTabOrder`
  and the `settingsTabOrder` entry in the per-table UI-flags cookie. Which order the
  tabs sit in is the same answer on every table, so it belongs beside the navigation
  size and the pin-side default rather than beside the filters. A reader who
  arranged one table's tabs in the previous release gets the declared order back
  until they set one on the Settings page; one action then covers every table. The
  stale key is dropped on read: `readPersistedUiFlagsFromCookie` now narrows the
  parsed payload to the keys `PersistedUiState` declares, because
  `parseVersionedPayload` casts rather than checks and a key removed from that type
  was still reaching the meta store.

  `TableSettingsTabRole` gains `'advanced'`. If you narrow that union or switch
  exhaustively over it, this is the change to look at. An order stored before this
  release is read the same way as any other partial one: `advanced` is appended at
  the end rather than the tab going missing. The column settings drawer maps no key
  onto the role and does not paint the tab.

  `GlobalSettingsState` gains a `tablePanel` key. The cookie version is unchanged,
  because a payload written without the key still parses.

  `createTableRouteLoader`'s `metaState` now always carries `settingsTabOrder`,
  where it previously carried the key only when a value existed. The value is still
  `undefined` when the reader has set no order, and `TableMetaState` still declares
  the property optional, so this widens what the loader guarantees rather than
  narrowing what the Table accepts.

  A draggable row's label truncates with an ellipsis rather than wrapping, and
  carries the full text in `title`. Two lines in one row changed that row's height
  while it was being dragged past, which the grouping panel's longer measure labels
  did routinely.

  `GroupingModeSection` and `TotalsPlacementSection` moved to
  `TableSettingsDrawer/AdvancedSettingsSection/`. Neither of their `*.stylex.ts`
  modules calls `defineVars`, so no custom property was renamed and a `createTheme`
  cannot drift on this.

- c45904c: The settings panel now takes the shape the reader gives it, and a grouped grid
  stops painting what it cannot use.

  `SidePanel` takes `isResizable`, `width`, `onWidthChange` and `onWidthCommit`: a
  splitter on the panel's inner edge, drag and keyboard both, held between 320px
  and 90% of the viewport by the gesture and again in CSS — so a width persisted on
  a wide display cannot paint off the edge of a narrow one. The change and the
  commit are separate calls, so a consumer can hold the live width somewhere cheap
  and persist only the settled one. Both table drawers wire that to the UI-flags
  cookie.

  The settings tabs are ordered by the reader, from a draggable list in the General
  tab, and one order governs both drawers: it is stated in roles, so the column
  drawer's Pinning tab moves with the table drawer's Columns tab. A stored order
  naming an unknown tab, or missing one, degrades to a partial preference rather
  than to a missing tab. The declared order is now General, Columns, Filters,
  Sorting, Grouping, Details. Totals position moves out of the Grouping tab into
  the General tab, where the rest of the panel-wide preferences already sit.

  Two changes to a grouped grid, both removing something that could not work:

  - **The row-actions column is no longer painted while a grouping is applied.** A
    group row is not a row anything can be done to and a grouped read returns no
    detail row, so the column drew an empty strip down every grouped grid. A
    consumer that relied on it should open a group's rows through the drill-down
    route, which applies no grouping.
  - **A grouped grid's columns are sized from one band, and the declared widths no
    longer apply to them.** Flooring a measure at 200 and then clamping it back
    under a source column's `maxWidth` of 180 left the splitter a range of zero, so
    measures could not be resized at all. The band is
    `VITE_TABLE_AGGREGATE_MIN_WIDTH`/`VITE_TABLE_AGGREGATE_MAX_WIDTH`, read from the
    consuming build at build time, defaulting to 200 and 600. A column declared
    narrower than that is no longer narrow while it is grouped.

  Also: the tab strip's scroll buttons no longer take focus on a press, which was
  putting a focused element inside an `aria-hidden` subtree and printing a console
  warning on every click.

### Patch Changes

- @lcabrera/api@0.4.2
- @lcabrera/utils@0.2.2

## 0.6.0

### Minor Changes

- 58db8e8: Fold and unfold one group level from its column's header menu.

  A column that is an applied group key now offers `Expand This Level` and
  `Collapse This Level` beside the two all-groups items. Collapsing folds every
  group at that column's level at once and leaves every other level's expansion
  exactly as the reader left it; expanding restores them.

  Both items read the same foldable set the per-row chevrons are drawn from, so
  neither can close a group the grid refused to offer, and a fold made from the
  menu is undone from the chevron on the row it left standing.

- 3e5ce01: Add a **Grouping** tab to Global Settings, holding three preferences that apply
  to every table: the totals mode, the totals position, and the default group
  fold.

  Each is stored only when it differs from the shipped default, so choosing the
  default clears the member rather than pinning it — which is what keeps a later
  change to a default from being overridden by a cookie written before it moved.
  The settings cookie version is deliberately **not** bumped: a v1 payload carries
  no `grouping` key, which already reads as an empty preference set, so bumping
  would discard everyone's navigation and pinning for nothing.

  **Where each one applies, because they do not share a seam.**

  - **Totals position** resolves in the loader, behind the two channels that
    already answer it: the search param wins over this table's cookie, which wins
    over the preference. A shared link still opens the way its author saw it.
  - **Totals mode** applies at the interaction that **creates** a grouping from no
    keys, not in the loader. The codec drops a `flat` mode rather than emitting
    it, so a link whose author chose flat and one whose author chose nothing are
    the same string; a preference read from the param would reinstate itself every
    time the reader switched back.
  - **Default group fold** seeds the expansion store, so a `collapsed` preference
    lands on the first paint rather than one paint later.

  Both reach the Table through the loader's meta rather than through
  `GlobalSettingsContext`, so a Table still renders outside the settings provider.

  Every read of the set's membership goes through one predicate, including the two
  that decide `aria-expanded` on a group row and which way a level's chevron
  points — both of which announced a fully folded grid as open until they were
  routed through it.

  **Breaking, and why it is `minor`:** `TableGroupExpansionState` renamed
  `collapsedGroupPaths` to **`toggledGroupPaths`** and gained a required
  `defaultFold`. The set now holds the groups folded the _other way from the
  default_ — identical to the old model under the shipped `expanded` default,
  where membership still means collapsed and empty still means fully open. The
  selector `useGetTableCollapsedGroupPaths` is now
  `useGetTableToggledGroupPaths`, and `areAllGroupsCollapsed` is replaced by
  `countCollapsedGroups`. If you read the store you are unaffected; if you
  construct the state or call those two, rename. `GlobalSettingsState` also gained
  a required `grouping` slice. These packages are `0.x`, so a break ships as a
  `minor` (ADR-103).

- 38dd86c: A table can state a restriction it cannot change, and a view arrived at can open
  at its declared columns every time (ADR-094).

  **`@lcabrera/ui` gains `lockedFilters` on the loader `meta`.** Entries of
  `{ columnKey, label, value }` plus an optional `refusal`, rendered by the filters
  panel as its own section above the reader's own filters, with its own heading and
  count. It offers no control, so `Clear Filters` and `Reset Filters` cannot reach
  it and `Active Filters (n)` still counts only what a reader can take off. A
  restriction that could not be read renders its `refusal` rather than an empty
  list. `toLockedFiltersHeading` renders the same entries as one line for a surface
  with a title rather than a panel. Nothing here is a `ColumnFilter` and nothing
  derived from it narrows a read.

  **`@lcabrera/ui` gains `isColumnLayoutTransient` on the loader `meta`.** With it,
  `columnOrder`, `columnPinning`, `columnSizing` and `columnVisibility` are neither
  restored from the persistence cookie nor written to it, so the grid paints its
  declared columns in declared order on every request. The write half is part of the
  feature: without it a layout change costs a `Set-Cookie` and a header carried on
  every later request for state nothing reads, and the persistence action reports
  success for a write it did not make. Filters and sorting are untouched — they
  travel in the URL.

  Both are route-declared and re-asserted unconditionally by
  `createTableRouteLoader`, so the client-controlled UI-flags cookie can neither
  claim nor deny either one.

  `resolveLockedFilters` may answer synchronously or with a promise, and it is
  started alongside the grouping-capability resolver rather than after it. Whichever
  way either one fails — a throw where it stands, or a rejected promise — the loader
  rejects with the first failure while the other's promise stays attended, so a
  failing pair leaves no unhandled rejection behind.

  **Breaking, `@lcabrera/server`: `toGroupHeading` is replaced by
  `resolveGroupRestriction`,** at
  `@lcabrera/server/db/olap/resolve-group-restriction.util`. It answers the same
  request as a list — one `{ columnKey, label, value }` per group key, outermost
  first — instead of a joined string, and it refuses rather than returning nothing.
  It refuses on the same conditions as `resolveGroupRead`, in the same order and
  out of the same message map, so a surface stating the restriction and a surface
  rendering the refused page cannot say different things about one request. A
  caller that wants the old string joins the entries, or uses `@lcabrera/ui`'s
  `toLockedFiltersHeading`.

  Migration: replace

  ```ts
  toGroupHeading({ columns, params, truncations });
  ```

  with

  ```ts
  const restriction = await resolveGroupRestriction({
    columns,
    isGroupRequired: true,
    params,
    selectTruncations,
  });
  ```

  `truncations` is no longer passed in; `selectTruncations` is the same catalogue
  lookup `resolveGroupRead` already takes, and it is called only when the token
  carries granularities.

- 870c355: Paint a grouped grid's measures in the order the aggregate list was staged in,
  and stop the header menu offering the layout actions a grouped column cannot
  take.

  **The measure columns move.** `withAggregateColumns` spliced each measure into
  the slot of the column it measured, so the painted order across columns was the
  declared column order — a table declaring `order_no` before `total_amount`
  painted `Count of Order #` first however the user had arranged the aggregate
  list, while the settings drawer beside it listed that entry last. A fourth
  derivation step, `withAggregateColumnOrder`, now orders the measure run by the
  staged list, ranking each measured column by its **first** entry so that
  column's measures stay contiguous — the header band is a visual span and only
  covers neighbours. **If your grouping stages measures across more than one
  column, its painted column order changes on upgrade.** Nothing persisted moves;
  the derivation writes no state, and the aggregate list is now the one control
  that decides the order. An ungrouped grid is untouched, and the settings
  drawer's Columns tab follows, since it reads the same derivation.

  **The header menu refuses what it cannot do.** A group key is force-pinned left
  and forced visible by the layout derivation on every pass, so Pin Left, Pin
  Right, Clear Pinning and Hide Column on one wrote state the next derivation
  discarded — the click was accepted and nothing moved. A measure resolves every
  layout action back to the column it measures, which then expands into all of
  that column's measures, so pinning one subtotal pinned its siblings; its three
  pinning items are now disabled while Hide Column stays enabled. Each disabled
  item states the reason in a `title`, because a disabled button fires no pointer
  events. Neither refusal applies to an ungrouped grid.

  **A new `Remove from Grouping` item** sits between `Group by This` and the
  whole-table `Clear Grouping`, dropping one key and leaving the rest of the
  grouping standing. `Group by This` still toggles off, so nothing that worked
  before stops working.

- 288bc6f: While a grouping is applied, the grid shows the columns the grouping names — the
  group keys in key order, then the measures — and the settings drawer's Columns
  tab shows that same set.

  A grouped grid used to paint every remaining declared column beside them, each
  one an em dash on every row, because nothing removed the columns the grouping did
  not name. A third derivation step now does, alongside the two that already
  measure and hoist, so it reaches neither the persisted column layout nor the list
  the drawer offers: clearing the grouping restores the consumer's own order,
  pinning and visibility exactly, as before.

  A measured **primary-key** column is now replaced by its measures like any other,
  so its header band spans its measures alone and no empty column is rendered
  beside them. A row id is resolved from the columns a consumer declared and never
  from the painted list, so row actions keep resolving wherever they did.

  The Columns tab reads that one derivation rather than building a second answer of
  its own: `Show` is on for a column the grid paints, the painted columns are listed
  first in the order the grid paints them, and the header count is the size of that
  set. Every declared column is still listed. Turning one **on** while grouped is
  now a request to add it to the grouping, so a prompt asks how — as a group key, or
  with one of the aggregates that column supports — and applies the choice to the
  grouping, taking the column off the hidden set at the same time. A column the
  grouping already names is simply shown again, with no prompt. When there is
  nothing to offer, the report names its cause — the key limit, an exhausted
  column, the distinct-count budget, or a column the endpoint offers in neither
  role — rather than claiming the column can be neither. Turning a column off is
  unchanged.

  While grouping is applied no row in that tab is draggable, because the order it
  shows is derived for its whole length and a drag would persist a derivation as
  the consumer's own column order. Dragging is unaffected once the grouping clears.

  The Filters tab is unaffected by the narrower painted set: it reads the columns
  a consumer declared, so a filter on a column the grouping neither keys nor
  measures stays listed and removable while the grouping is applied, and adding one
  from the picker works for every column the picker offers. A filter restates the
  read rather than the layout, so it takes effect without waiting for the grouping
  to clear.

  An applied grouping that names no column the table declares — a shared link from
  a table with a different column set, or a hand-edited parameter — now leaves the
  settings drawer's Columns tab behaving exactly as an ungrouped one: rows in the
  consumer's own order, every row draggable, and a hidden column shown by ticking
  it rather than being asked which grouping role it should take. The grid already
  ignored such a grouping; the tab now agrees with it.

- 48d8ce6: Fix the grouped Table's share bar and the function picker, keep a column's
  aggregates together, and settle the grouping menu.

  **The share bar never filled.** `TableGroupShare`'s track sits in an
  `inline-flex` container, so it is blockified as a flex item and draws — but it
  set no `display` of its own, leaving the fill span inline, and `width` and
  `height` do not apply to an inline non-replaced box. The percentage read
  correctly beside a bar that was empty at every ratio. Both track and fill now
  declare `display: block`. Note for anyone reading the old comment there: it
  claimed the dynamic style keeps the value out of a `style` attribute for CSP
  reasons. It does not — StyleX emits `style="--x-width: 10%"` — and the comment
  is gone.

  **The "Select a function…" picker shimmered permanently.** `VirtualSelect` had
  no disabled state, so the caller reached for `isBusy`, which is what draws the
  loading overlay. It now takes **`isDisabled`**: inert exactly as busy is, with
  no shimmer.

  **A column's aggregates stay contiguous.** `DraggableItem` takes an optional
  `groupId`, and `DraggableList` refuses a drop that leaves **more** groups split
  than it found (`countFragmentedGroups`) — other consumers pass none and are
  unaffected. Compared rather than judged outright, because an interleaved list
  arrives without anyone crafting one: a `grouping` link written before this
  release carries an interleaved `agg`, and refusing every imperfect result would
  leave a sufficiently fragmented list with no drop it would accept at all. `addTableColumnAggregate` also stops
  appending to the tail, which could build an interleaved list with no drag at
  all. The grid already clamped this at paint time; the drawer can no longer
  express the state it clamped.

  **Menu.** A separator between the grouping items and the fold items, and
  `Remove from Grouping` is now **`Remove This Group`**, carrying the same icon as
  the remove button on the draggable rows. **`Group by This` adds only** — applied,
  it is disabled and names its own cause, because `Remove This Group` is now the
  removal (ADR-101).

  **An open settings drawer follows a live grouping change.** Its drafts are
  seeded at mount, and the grouping write path bumped nothing it watches, so
  removing a key from the header menu left the Grouping tab still listing it.
  `useSetTableGrouping` now bumps `drawersSyncNonce`, which sorting, pinning and
  visibility already did.

  **The Sorting tab reads a measure properly.** It looked labels up in the
  declared columns only, so a measure sort painted its raw `total_amount:min`
  token; it now reads `Minimum of Total Amount`, from a resolver the Grouping tab
  shares so the two cannot drift. Measure sorts are also listed after the column
  sorts, which is the only order the read applies —
  `buildGroupOrderByClause` splices every aggregate term in at the innermost group
  key however the rows are dragged.

  **The share bar is legible.** Its fill was `brandPrimary`, which is
  `#ffffff00` in the light theme and near-black in the dark one. It is now `info`.

  **Breaking, and why it is `minor`:** two composition hooks under
  `@lcabrera/ui/components/VirtualSelect/hooks` and
  `.../VirtualSelectTrigger/hooks` renamed their `isBusy` member to `isInert`,
  because it now means "busy **or** disabled" and the old name is the confusion
  that caused the shimmer bug in the first place. If you call
  `useVirtualSelectDropdown` or `useVirtualSelectTrigger` directly, rename that
  member; `VirtualSelect` itself is unchanged apart from the added prop. These
  packages are `0.x`, so a break ships as a `minor`.

  **The Grouping tab's toolbar matches every other tab's.** Its clear carried the
  header menu's `UngroupRowsIcon` where Filters, Sorting and Columns all carry
  `EraserIcon`, and it had no reset at all — on the stated grounds that grouping
  has no cookie-persisted default to reset _to_. That was never what reset means
  here: `useResetSorting` and its siblings re-seed the draft from the **applied**
  table state, which grouping has like everything else. **`Reset Grouping`** is
  now beside the clear, and `useResetGrouping` is exported from the drawer's
  actions.

  **The Sorting tab drops the columns a grouped read cannot order.** `toGroupSort`
  keeps only the terms naming a group key or a staged measure and silently drops
  the rest, so a grid grouped by two keys was offering every other declared column
  as a sort that would never run — and `Sort by Column Order` staged all of them
  at once. Both Sorting surfaces now read one predicate. Note that a measured
  column is out too: summing `total_amount` puts `total_amount:sum` in the read,
  not bare `total_amount`. The entries are filtered from the **view** only —
  they stay in `sorting`, so clearing the grouping brings them back (ADR-102).

- 44135f9: Let a measure be pinned, offer the aggregate functions only where they do
  something, widen the measure columns for their share bar, and reach a tab the
  drawer is too narrow to show.

  **Pinning a measure is allowed again, and it moves the whole band.** The
  previous release disabled Pin Left, Pin Right and Clear Pinning on a measure
  because the action resolves back to the column it measures and expands into all
  of that column's measures. Pinning `Sum` therefore pins `Total Amount`, and
  `Minimum`, `Maximum` and `Sum` travel together — a wider gesture than the one
  asked for, but the one their shared header band can draw. The three items are
  enabled, each carrying a `title` that says so. A group key still refuses all
  three: it is force-pinned left on every derivation, so the click would be
  discarded.

  **The per-column settings drawer answers the same way.** Its Pinning tab
  offered a group key a side the next derivation threw away, and its Clear Pinning
  appeared to undo the hoist. Both are disabled there now, with the same sentence.
  The drawer's write path maps a measure's pinning — and only its pinning — back
  to the column it measures, so the drawer and the header menu do the same thing,
  and the tab opens on the side the band actually holds.

  **The aggregate functions leave the header menu while the grid is flat.** An
  aggregate applied with no group keys has no group row to state a value in, so
  the function list and `No Aggregate` are offered only once a grouping is
  applied. The grouping commands beside them are unchanged, because they are how
  a grouping starts. Once grouped, opening the menu **on a measure** now offers
  its source column's functions with the applied ones pressed, so the band can be
  changed — another function added, or one dropped — without going back to the
  column it measures, which a grouped grid does not paint. The functions are a
  multi-select, not a radio: picking `Average` beside an applied `Sum` adds an
  `Average` column, and `No Aggregate` clears every measure of that column. Both
  items say so on hover.

  **Measure columns start wider.** A derived measure inherited the `minWidth` of
  the column it measures, leaving no room for the share-of-grand-total bar and its
  percentage beside a value that is already the widest thing the column holds.
  Each measure column now starts at a floor of its own, never crossing a
  `maxWidth` the column declares and never narrowing a source already wider than
  it. **A grouped grid's measure columns are wider on upgrade.** Resizing one
  still works and still persists.

  **A tab strip too wide for its panel can now be scrolled.** `Tabs` clipped the
  tabs that did not fit — in a narrow settings drawer the last tabs were
  unreachable by mouse. The strip scrolls horizontally, with a chevron appearing
  at each edge only while there is something in that direction, and the selected
  tab is brought into view when it changes. Keyboard navigation is unchanged.

### Patch Changes

- 6c91da2: `Collapse This Level` folds the groups its own column states.

  It folded the level above the open column instead, so the column acted on was
  the one whose rows disappeared, and the three fold controls in a key cell — the
  chevron, the expansion keys and the menu pair — did not agree with each other.
  They now answer from one derivation: a level command is the union of the folds
  the chevrons in that column offer.

  The pair is offered on every applied group key and withheld on a column that is
  none. It is disabled wherever that column's groups own no rows, which is the
  innermost key's ordinary state and every key column's state under `flat`. On the
  outermost key it is live, and folding from there leaves that key's own rows on
  screen carrying a working chevron (ADR-097).

- 2f6c694: Align a group row's cells by their column's data type, as detail rows already
  were.

  A `currency` or `number` column now renders its group-row content flush right and
  a `boolean` or `date` column centred, so a `Sum`, an `Average` and the numbers
  beneath them share one edge and can be compared down the column. The em dash on a
  column carrying no aggregate, a group key cell, and a detail row's blanked key
  column follow the same rule.

  Every group-row cell reaches `TableBodyCell` as already-rendered content, and one
  flag used to answer both "do not wrap this in the text span" and "do not align
  this". The second answer was written for a consumer's own `render()` output and
  was being applied to grid-supplied content as well. The two questions are now
  separate: `TableBodyCellDescriptor` carries the column's `dataType` on its custom
  branch and the cell aligns by it, while a consumer's `render()` output carries
  none and is unchanged — no alignment class is applied to it.

  Nothing changes for an ungrouped grid.

- ad03a24: Make the published READMEs readable with only the installed package on disk.
  Every relative link that escaped the package directory is now the absolute URL
  the other READMEs already use, the two-package split states its reasoning
  instead of only citing the ADR that holds it, and the three references to files
  that travel in the repository but not in an install say so.
- 62bb601: Stop shipping documents a consumer cannot read, and gate the recurrence.

  `@lcabrera/ui`, `@lcabrera/server` and `@lcabrera/utils` shipped the whole
  markdown set beside their source — every `ARCHITECTURE.md`, the artifact
  inventory, the pattern guide. Those are written for a reader who has the
  repository cloned: in an install they are pages of relative links to a decisions
  directory that is not in the tarball, plus decision citations by bare number.
  `files` now carries `"!src/**/*.md"`, so the source arrives without them and the
  README states what a consumer needs, linking the rest by absolute URL.

  Every other published package carries the same negation for whichever directory
  it publishes its source from — `src`, or `scripts` for the two `.mjs` packages.
  It is inert in each of them today and changes nothing that ships, which a
  before/after comparison of every packed file list confirms. It is there
  because it is the only guard that makes a newly added `src/ARCHITECTURE.md`
  fail to ship outright, rather than merely be likely to trip the content gate on
  its way out. `@lcabrera/devkit`'s `assets` are the deliberate exception: that
  markdown is what the package exists to copy.

  `@lcabrera/repo-standards` adds `repo-verify-shipped-docs`, which packs each
  package named in `publishing.publicPackageDirs` and reads the markdown back out
  of the tarball — `files` decides its corpus, not the working tree, which is the
  only way to see a negated pattern at all. It reports a relative link that leaves
  the package, a link to a file the package does not ship, a path anchored at one
  of the author repository's own directories (`gates.shippedDocs.repoOnlyDirs`,
  defaulting to the conventional monorepo layout), and a decision cited with no
  absolute URL on the line. An empty package roster, and any package that ships no
  readable document, are refused rather than passed.

  The remaining published READMEs stop naming the repository's own tree in
  passing: the source directory each package lives in is now a link a reader can
  open.

- a26ff71: Remove the comments a declaration's name, signature and types already state,
  from every package source.

  Nothing about behaviour changes, but the removal is visible in an editor: a
  declaration's JSDoc is carried into the published `.d.mts`, so a tooltip that
  used to show a paragraph now shows the signature. What the paragraph said lives
  where it is dated — the ADR that owns the decision, or the pull request that
  made it — and the annotations a build reads (`@param`, `@returns` and the rest,
  in the JavaScript sources that ship them) are untouched, as are the one-line
  notes on a member of an exported type, which reach an installer and state what
  the member's own type cannot.

  Four declarations changed shape rather than only losing prose, because their
  only body was a comment and removing it left an empty block: `getApiBaseUrl`
  resolves a request URL through a helper instead of swallowing the parse in an
  empty `catch`, `parseVersionedPayload` and `collectPersistedStateSlices` return
  and `continue` explicitly, and the logger's no-op is an expression. Each behaves
  as it did. `collectPersistedStateSlices` also drops its `transformRaw`
  parameter, which every caller filled with the percent-decode
  `parseVersionedPayload` already performs.

  Two union member orders moved with them — `TableResponseError`'s arms and
  `AggregateItem`'s intersection — because the sort those rules apply reads the
  member's source text, and the text no longer carries a comment. A union is
  unordered to a consumer.

- Updated dependencies [62bb601]
- Updated dependencies [a26ff71]
  - @lcabrera/api@0.4.2
  - @lcabrera/utils@0.2.2

## 0.5.0

### Minor Changes

- f8edbbc: **Breaking**, landing as a `minor` because `@lcabrera/ui` is pre-1.0 — while a
  package is `0.x` a break is a `minor`, never a `major` (see `packages/CLAUDE.md`).

  A group's rows now open in a **route** rather than being spliced underneath the
  group row. The inline drill is gone, and with it three props.

  **Removed from the public surface:**

  - `onDrillGroup` (`TableLayout`) and `fetchDrill` (`TableRouteView`,
    `useTableRoutePage`)
  - `isGroupDrillEnabled` (loader `meta`)
  - `TableGroupDrillFetcher`, `TableGroupDrillRequest`, and the drill row types
  - `toGroupKeyColumnFilter`, whose only consumer was the hand-off row

  **`@lcabrera/server` gains `resolveGroupRead`** — the whole decision of what a
  request that may name a group should read: token present or not, an unreadable
  one refused, the translation applied, the page positioned. A route supplies only
  its page ceiling, its tiebreaker column, and the catalogue lookup for a truncated
  key. It returns a read or a refusal carrying the sentence to render.

  `resolveGroupRead` takes `isGroupRequired` for a route that serves nothing but
  one group: there, an absent token is refused rather than read as the whole set.

  **`@lcabrera/server` also gains `toGroupHeading`** — the heading that route
  shows, read back out of the token. A truncated key is formatted as its period, so
  the heading reads `2021-06` like the group row that was clicked rather than the
  instant underneath it.

  **Added in their place:** `groupDetailsPath` on the loader `meta` — where the
  route serves one group's rows. A path rather than a callback, because a function
  does not survive the loader boundary and a path does, so the whole pair collapses
  into one declaration alongside every other capability. Absent means the
  affordance is not offered, so a route that declared neither is unaffected.

  The innermost key of a complete group row becomes a link carrying the group as a
  token plus every other search param; the route it opens reads them as its floor.
  The link is not a tab stop — `tabIndex={-1}` with `Enter` handled on the focused
  cell, the same rule the chevron follows, because the grid has exactly one tab
  stop addressed by row key plus column key.

  **Also added: `isUrlStateNested`.** A table rendering inside another table's
  route shares its URL, and the table's own sort and filters travel through that
  URL — it is the only channel its loader reads. Declared, every search param the
  table writes and reads carries a `nested.` prefix, so both tables own their state
  on one URL and neither re-filters the other. The group link seeds the nested
  params from the list's, which is the floor the group was computed under, so the
  route opens on exactly the set the count beside it described and a reader can
  narrow from there.

  Suppressing the write instead was tried and is wrong: the drawer would show the
  new filter and the grid would keep the old rows.

  **Why the shape changed rather than the drill being fixed.** The bounded page
  never paged again, so "show me this group's orders" was permanently truncated.
  The cost was not the fetch but the state around it: a four-member status per
  group, chrome rows that are neither summary nor data occupying real height in
  the virtualized row array, a marker field parallel to the group marker, and a
  splice inside the loop that builds the row/meta pair the focus model indexes by.
  A render-path `TypeError` that emptied the whole table took three composing
  defects to produce, none of them in the drill's own logic and all three in
  machinery that existed only to splice rows into a grid not built to have rows
  spliced into it.

  `TableGroupTreeRowMeta` loses `isDrillable`; `hasChildren` alone decides
  `aria-expanded`, and a leaf group is simply not a tree node to open.

  Migrating: replace `isGroupDrillEnabled: true` plus a `fetchDrill` prop with
  `groupDetailsPath: '<your route>'` on the loader `meta`, and serve that route.
  Removing them is a compile error rather than a silently inert affordance.

  See ADR-087, which supersedes ADR-079.

### Patch Changes

- 0be6483: Shipped documentation names React Router rather than the major it is on.

  `@lcabrera/devkit`'s seeded `rules/routes-data.md`, `@lcabrera/ui`'s Form
  `ARCHITECTURE.md` and `INVENTORY.md`, and a `SelectField` comment all stated a
  major version as a present fact — as the shorthand `RR7` in most cases — and every
  one was a full major out of date, because the catalog has pinned the next one for
  some time.
  Nothing checks a version written into prose, which is why it went wrong quietly
  and why the wording is now the framework's name and its mode ("React Router
  framework mode"), which stays true across a major.

  A version still belongs in prose where it is a floor a reader must clear, such as
  the middleware reference's `requires v7.9.0+`; those are unchanged.

- 55211d7: Point `homepage`, `bugs` and `repository.url` at the repository's new name.

  The old URLs still resolve — GitHub redirects them — but only while the old name
  stays unregistered, and a published version's metadata can never be corrected in
  place. Every already-published version keeps the old URL permanently, so this is
  the first release whose links are right on their own.

  `@lcabrera/eslint-plugin` also changes what it prints into a consumer's lint
  output. ESLint shows `meta.docs.url` beside every finding, and none of the ten
  rules had a URL that resolved: eight emitted `https://example.com/rule/<name>`,
  the placeholder the first rule was scaffolded from, and two pointed at a
  `/rules/<name>` path this repository has never had. All ten now link to the
  rule's own section in the package README, which does exist, and they build that
  link from one shared factory instead of ten copies — the copies are what let
  eight of them drift.

- 9f1cc03: JSDoc on exported types is shorter. Signatures are unchanged. Comments that only
  restated a name are gone; traps and invariants stay on the line they govern
  (ADR-088).
- Updated dependencies [55211d7]
- Updated dependencies [9f1cc03]
  - @lcabrera/utils@0.2.1
  - @lcabrera/api@0.4.1

## 0.4.0

### Minor Changes

- 4911e39: Each aggregate selected on a grouped Table now renders as **its own column**,
  under a two-level header naming the source column above the function.

  Previously every aggregate applied to a column landed in that column's single
  cell, so two measures on `Total Amount` rendered as one cell reading
  `Average … Minimum …` — truncated together, under a header that named neither,
  and sortable, resizable and pinnable neither separately nor at all. A measure is
  a column's worth of data; giving it a column puts it inside the machinery every
  other column already has.

  The columns are **derived, not declared**: they appear when a grouping is
  applied and vanish when it clears, and nothing about them reaches the persisted
  column layout — so a deselected aggregate needs no cleanup, and ungrouping
  restores your own columns exactly. A **primary-key** column is measured beside
  itself rather than replaced, because a table with no column carrying
  `isPrimaryKey` cannot resolve a row id for its CRUD links.

  Sorting a measure column now reaches the query. `toGroupSort` turns a sort
  naming a measure into an aggregate `ORDER BY` term and places it after the key
  terms, which is the one position that both orders something and is accepted —
  an aggregate ahead of a key is refused rather than quietly demoted.

  **Breaking, for a consumer calling the column derivations directly.**
  `deriveColumnViewState` and `getPinnedDerivedColumnsState` now require an
  `aggregates` argument. It is required rather than defaulted on purpose: these
  functions are re-run on every column change, and a caller free to omit it would
  silently paint the source column instead of its measures on the next pin, hide
  or resize. Pass the applied `aggregates` from the grouping state — `[]` where
  nothing is grouped.

  Two additive changes to the published type surface:

  - `DataKey` admits `AggregateColumnKey` (`` `${string}:${TableAggregateFn}` ``),
    by the same precedent that admits `'actions'` — a column identity that names
    no field of the row.
  - `TableColumn` gains an optional `headerGroupLabel`, the name stated above a
    derived column in the header band.
  - `pruneSortingToColumns` is exported: it drops a sort naming a column
    **nothing can order by**, which is what stops a measure sort outliving its
    column. It takes the declared column keys and the painted ones as two
    separate arguments, because a measured column is replaced while grouped —
    pruning against the painted list alone would discard a sort on a column that
    is merely not on screen.

  A measure **inherits its source column's layout locks**. `isStatic` and
  `isResizable` carry onto the derived columns, so a column you froze cannot be
  pinned, hidden or resized through the measures that replace it — every layout
  action on a measure acts on the column it measures, which would otherwise have
  made a measure a way around the lock. The flags describing the _data_ do not
  carry: a measure is never filterable or groupable and always sortable,
  whatever its source allows.

  **One known limitation.** A measured column is replaced, and every row renders
  over the same columns — so a **drilled detail row** has no cell for its own raw
  value while an aggregate is applied to that column. Keeping the source column
  alongside its measures would fix it at the cost of an empty column on every
  group row of every grouped view, to serve rows only a drill produces. The
  inline drill is being replaced by a modal route that applies no grouping, where
  every declared column is present and the question does not arise.

- ae3022a: A date or timestamp column can now be a group key at a chosen granularity —
  year, quarter, month or day — instead of being refused for holding one value per
  calendar day.

  ```ts
  await selectGroupedRows({
    aggregates: [{ fn: 'count' }, { column: 'total_amount', fn: 'sum' }],
    allowedColumns: ['order_date', 'total_amount'],
    grouping: 'rollup',
    keys: ['order_date'],
    maxRows: 5000,
    periods: { order_date: 'month' }, // ← new
    schema: 'public',
    table: 'orders',
  });
  ```

  The granularity is a **column-keyed map beside** the key list, not a member of
  it: a column can be a group key at most once, so a map is per-key by
  construction and `keys` stays `readonly string[]` in both packages, in the URL
  and in every group path. `OlapGroupPeriod` lives in `@lcabrera/api` and both
  other packages alias it — it travels in two params, so it is wire vocabulary.

  **`ColumnGroupingCapability` gains `periods`, and it is independent of
  `canGroup`.** A date column is routinely refused as a raw key and legal at a
  month, so read `periods` _instead of_ `canGroup` for a temporal column rather
  than after it:

  ```ts
  { column: 'order_date', typeName: 'date', role: 'dimension',
    canGroup: false, refusal: 'too-many-distinct', distinctEstimate: 1800,
    periods: ['month', 'quarter', 'year'] }
  ```

  The cardinality guard measures the **truncated** expression. `pg_stats` has no
  distinct count for `date_trunc('month', c)`, so the capabilities query now reads
  the column's histogram range and the estimate is bounded by both that range and
  the raw distinct count.

  **Truncation is performed in a stated time zone.** `date_trunc(field,
  timestamptz)` resolves against the session `TimeZone`, so the same order falls in
  December for one caller and January for another. `timestamptz` keys are pinned to
  UTC; `date` and `timestamp` are cast so the call cannot promote them through the
  session zone.

  **Drilling a truncated group is a half-open range**, `gte` the period start and
  `lt` the next — the group's value is a period start no row holds, so an equality
  returns the boundary row alone. `toDrillRead` takes a new `truncations` argument
  for this; `toGroupKeyTruncations` builds it from the capabilities. `toGroupRow`
  and `decodeGroupedRows` take the same argument, and use it to head a period group
  `2021-06` rather than with an ISO instant.

  In `@lcabrera/ui`, an applied temporal key in the settings drawer carries a
  granularity control offering exactly the periods the route reports. The
  `grouping` URL param gains a `gran` member beside `agg`; it is dropped when
  empty, so an untruncated grouping produces the link it always did.

  **Breaking for anyone constructing these types by hand.**
  `ColumnGroupingCapability.periods` and `TableGroupingState.periods` are required
  rather than optional — a surface that omitted one would silently offer nothing.
  Values produced by `getColumnGroupingCapabilities` and the loader are unaffected.

- dd82183: A grouped table can now drill a leaf group into its own rows.

  A group row states how many rows it holds; until now there was no way to see
  them without ungrouping the whole table and rebuilding the filters by hand.
  Clicking the chevron on a **leaf** group — one whose path names every applied
  group key — fetches one bounded page of its rows and splices them underneath it
  (ADR-079).

  **Wiring it takes two things, and both are deliberate.** The route declares
  `isGroupDrillEnabled` on its loader `meta` (ADR-063), and supplies `fetchDrill`
  to `TableRouteView`. The flag says the endpoint exists; the fetcher is the call
  that reaches it, and it is a prop because a function does not survive the loader
  boundary. `useTableRoutePage` composes the query, so a drill inherits the
  grouped view's filters and sort by construction — a drilled page read under
  different filters returns rows that are individually true and wrong under the
  heading above them.

  **One page, then a hand-off.** Where a group holds more rows than the page
  fetched, the last row states the shortfall and links to the same table
  ungrouped, filtered to that group. There is deliberately no second page: the
  hand-off exists so nobody has to build in-place paging inside a group.

  **A drill can fail, and says so.** A rejection renders a row that names no cause
  and names the gesture that retries — closing and reopening the group. Nothing
  retries on the user's behalf, which is what keeps a bounded read bounded.

  **Accessibility.** A drillable leaf now carries `aria-expanded`, reading `false`
  until the group has been opened — it flips when the drill is asked for, not when
  the rows land, because the loading and failure rows are themselves content under
  it — and responds to `ArrowRight`/`ArrowLeft` like any other tree node. The hand-off is a real link but is **not** a tab stop — the
  grid has exactly one (ADR-062) — and is reached with `Enter` on the focused
  cell, which now follows any linked cell's link.

  The hand-off is withheld where a group key cannot be expressed as a filter, such
  as a NULL key: a partial filter selects a larger set than the group, so the link
  would open a table showing the wrong rows under the right heading.

  `TableGroupDrillFetcher` and `TableGroupDrillRequest` are exported for typing a
  route's fetcher. A table that declares no drill behaves exactly as before.

- f85324d: Adds a column filter that selects the rows where a column **holds no value**.

  Until now every member of `ColumnFilter` carried a value and mapped to a
  comparison, and SQL equality against NULL is never true — so there was no
  filter a user could build, or a URL could carry, that selected null rows. The
  gap was load-bearing: `resolveDrillHandoffSearch` refuses to offer its link at
  all when a group's key is NULL, because "the filter vocabulary has no 'is null'
  member", and the NULL group is the one a reader is most likely to click into.

  **The query layer already emitted `IS NULL`.** `QueryFilter` has a unary arm and
  `appendFilterClause` gives it a branch that binds no parameter. What was missing
  was a vocabulary that could reach it, so this adds the span between: an
  `EmptyFilter` in both packages' `ColumnFilter` unions, a `toQueryFilters` arm
  producing the unary filter, a URL codec, and the operators in the filter editor.

  **It is its own `type`, not an operator on the value-carrying filters.**
  Emptiness is not a comparison: adding `isEmpty` to `TextFilter` and its siblings
  would put a `value` on every one of them that must then be ignored, and force
  each editor to hide its own input. One value-less member keeps "carries a value"
  true of every other member of the union.

  **Empty means SQL NULL and deliberately not the empty string.** A text column
  can hold both and they are different facts — `''` is a value someone stored.
  A column where `''` is meaningful wants a text `equals ''`.

  The operators are offered for **every** column type, because any column can hold
  nothing; the data type decides which comparisons make sense, not whether
  emptiness does.

  **In the URL it is an object, `{"op":"ie"}`, not an array.** Every other
  compact filter is an array, and a select filter is written as its bare values —
  so `["ie"]` already means "this column equals the value `ie`". Claiming that
  form would have made `ie` and `nie` reserved words in a position holding
  arbitrary user data, turning a consumer's "country is ie" link into "country is
  empty" with nothing to say so.

  A boolean column gets these operators from `BooleanFilterInput` rather than the
  operator dropdown, which `FilterInputs` does not render for one.

  For consumers: `ColumnFilter` gains a variant, so an exhaustive `switch` over
  `filter.type` that previously compiled may now need an arm. Three such
  dispatches inside these packages did — the URL serializer, the drawer's
  validity check, and the URL-restore compatibility check — and each would have
  dropped the filter silently rather than failing.

- 5f43ece: A grouped grid folds a group from the row that starts it, not the subtotal that
  ends it.

  The chevron sat on whichever row owned loaded children, which under a rollup is
  the **subtotal** — and a subtotal is emitted after the rows it totals. So a
  group's label appeared at the top of its block and the control for it at the
  bottom: to collapse a group you had to scroll to its end first, and on a group
  longer than the viewport the control for the block you were looking at was
  off-screen entirely.

  The control now renders in the cell where its level's key is **drawn**. A row
  states its ancestors and does not own them, so those are the levels it folds,
  each in that key's own column; a carried cell renders no control, exactly as it
  renders no label. `ArrowLeft`/`ArrowRight` act on the level the focused column
  holds, so the keyboard folds what the chevron in the same cell folds.

  Two rules keep it coherent, and both are stated in the ADR-080 amendment:

  - **A row skips its own group only when it is a subtotal, and only while that
    group is open.** Every other group row precedes what it owns, so folding
    itself already puts the control at the top. Once a group folds, its subtotal
    is the only row left, so the control returns there and the group can be
    reopened.
  - **A leaf that has already drilled answers with its drill**, not a fold, because
    the drill reports a group as open from the moment the fetch starts rather than
    when its rows arrive.

  No tab stops and no ARIA are added. The chevron is still `aria-hidden` and still
  not a button, and `aria-expanded` stays on the row describing that row's own
  group — a row does not report its ancestors' states.

  The published surface is unchanged — `reports/api-surface/ui.txt` is
  byte-identical, because the types this moves through (`TableGroupDisclosureState`
  and the new `TableGroupLevelDisclosure`) are internal to the Table and are not
  exported from the package. What a consumer sees is the behaviour: where the
  chevron is, and which group it folds.

- f608a76: A grouped Table can open or fold **every** group in one action, and a fold that
  could not be undone is no longer offered at all.

  The column header's grouping section gains **Expand All Groups** and **Collapse
  All Groups**, beside "Clear Grouping" and gated the same way — always shown so
  the menu keeps its shape, disabled when there is nothing to do. They are ordinary
  menu items, so they are reachable by keyboard, and they take effect immediately
  rather than being staged behind the settings drawer's Accept: expansion is client
  state, not a setting.

  **"Collapse all" folds to the outermost level, never to nothing**, because a
  collapse hides a group's **descendants** and never the group row itself. Folding
  every group therefore leaves one row per top-level group, plus the grand total —
  so there is always something left to expand back from.

  ```
  Cancelled  Business  Critical            Cancelled ·total·
  Cancelled  Business  ·total·             Active    ·total·
  Cancelled  Retail    ·total·      →      ·total·
  Cancelled  ·total·
  Active     ·total·
  ·total·
  ```

  **Breaking in effect for `flat` grouping, though the API is unchanged.** A row
  could previously fold an ancestor level — `(Berlin)` in a `city › status`
  grouping — that a flat read never emits a row for. Folding it hid every row of
  the group and left nothing behind carrying the control, so the group could not be
  reopened from the grid at all. A group is now foldable only where a row survives
  the fold to undo it, which under `rollup` and `cube` is always its subtotal.
  Under `flat` the chevrons are therefore gone and both new menu items are
  disabled — a flat result has no hierarchy on screen to fold.

  For consumers reading the group tree directly, `resolveTableGroupTree` now also
  returns `foldableGroupPaths`: the one set every chevron, the keyboard fold and
  the two menu items are derived from.

  Focus follows the fold. Collapsing every level at once moves the grid's focus
  target to the top-level group containing the focused row, rather than to whatever
  row shifted into its index — which after a collapse-all is usually the grand
  total.

- bd7b00c: A grouped row can now be expanded and collapsed with a pointer.

  Group expansion has worked since the treegrid slice, but the only thing wired to
  it was the arrow-key handler — so to anyone using a mouse the feature did not
  exist. The hierarchy column now leads with a disclosure chevron that toggles the
  group it sits on, and reserves the same space on rows with nothing to open so
  sibling labels stay aligned. The chevron replaces the decorative group icon that
  used to occupy that spot.

  **The chevron is deliberately not a button.** The grid has a single roving tab
  stop addressed by row key plus column key; a button here would add a second one
  inside a cell that already owns one. Expansion state stays on the row, where
  `aria-expanded` already carries it, and the keyboard path is unchanged —
  `ArrowRight` expands, `ArrowLeft` collapses, exactly as before.

  Adds `DisclosureIcon` to the icon set.

- 41314fe: A grouped Table now renders each group key's value in that key's **own column**
  rather than in a grid-owned hierarchy column, and reads a row's level from which
  key columns are filled rather than from an indent
  ([ADR-080](https://github.com/luciocabrera/vite-react-compiler/blob/main/docs/decisions/ADR-080-a-group-key-renders-in-its-own-column.md)).

  Four things this fixes, three of them visible before:

  - A `flat` grouping rendered no hierarchy at all — every row sat at the same
    depth and only the innermost key was drawn, so grouping by four keys showed
    one.
  - A `rollup` stated a group's identity _after_ the rows it totalled.
  - A key column had no header of its own, so sorting or filtering by a group key
    had no in-grid home.
  - A lattice result could not be rendered at all, which is why `cube` is absent
    from `TableGroupingMode` while `@lcabrera/server` has emitted it since #574.
    Nothing in the rendering stands in the way now; admitting the mode is separate
    work.

  While grouping is applied the key columns are hoisted to the head of the column
  order and the left pin, in key order, and forced visible. That is a derivation
  and never state — your `columns`, `columnOrder`, `columnPinning` and
  `columnVisibility` are untouched, so ungrouping restores the layout exactly. A
  group key is locked against dragging and hiding while grouped, but keeps its
  width and its header menu.

  **Breaking for anyone reaching past the public surface:** the synthetic
  hierarchy column is gone, along with `TABLE_GROUP_HIERARCHY_COLUMN_KEY` and the
  `table-group-label` test id. A grouped row now paints exactly the columns you
  declared — one cell fewer per row.

- 3ee47e8: A group's path now carries its key **values**, not only their labels.

  `TableGroupKeyValue` gains `readonly value: unknown` beside its existing
  `label`. The label is unchanged and stays formatted — it is what the hierarchy
  column renders, and only the service that read the row can produce it, since
  nothing downstream resolves a path entry back to a column descriptor.

  **Why both.** Formatting is lossy in exactly the direction a query needs. A NULL
  group key renders as `(empty)`, a date as an ISO string, a boolean as `'true'` —
  so a filter built from the label reads `category = '(empty)'` and matches
  nothing, silently, on the group a user is most likely to click into. The raw
  value is what a drill turns back into the restriction the group came from
  (ADR-079). This is the same split `TableGroupAggregateValue` already carries
  after the aggregate fix: the display string and the datum answer two questions.

  **Breaking for anyone building a `TableGroupRowSummary`.** Supply the raw column
  value alongside the label you already produce:

  ```diff
   path: groupedKeys.map((columnKey) => ({
     columnKey,
     label: toGroupLabel(row[columnKey]),
  +  value: row[columnKey],
   }))
  ```

  The summary guard checks `value` for **presence**, not type — `null` is a
  legitimate key and a NULL group is a group, while an entry carrying no `value`
  key at all is malformed and refuses the whole summary.

  **Stored expansion state is unaffected.** `resolveGroupPathKey` still encodes
  `[columnKey, label]` only, so a collapse persisted before this change still
  matches its row. That is pinned by a test rather than left to inspection —
  adding `value` to the encoding would silently re-expand every stored collapse.

- 8460f5b: A grouped row now reads as a total rather than as a styled data row.

  **Aggregates are formatted by the grid, and travel raw.**
  `TableGroupAggregateValue.label: string` is replaced by
  `value: unknown`. A grouped service no longer formats its measures — it passes
  the value through as the database returned it, and the cell renders it with the
  column's own `dataType`, `format` descriptor and locale, exactly as a data cell
  in that column is rendered. A `sum` under a currency column now renders as
  currency instead of as the raw Postgres `numeric` string, and an `avg` honours
  that column's fraction digits. `count` renders as a tally even on a currency
  column, since it answers "how many rows" rather than an amount.

  **Breaking for anyone building a `TableGroupRowSummary`.** Replace each
  aggregate's `label` with `value`, and drop the formatting that produced it:

  ```diff
   aggregates: rows.map(({ columnKey, fn, alias }) => ({
     columnKey,
     fn,
  -  label: formatValue(row[alias]),
  +  value: row[alias],
   }))
  ```

  `path` entries are unchanged and still carry a formatted `label` — a key cannot
  be resolved back to its column client-side, so it has to arrive rendered.

  **The hierarchy label no longer prints the group's row count.** A count belongs
  in the column it aggregates, under that column's header; select a `count`
  aggregate on a column to show it. `TableGroupRowSummary.count` is unchanged and
  still carried.

  **Group, subtotal and grand-total rows now paint on three different grounds**,
  so a total is a different kind of row before its label is read.

- c5e58c8: A table route can declare a default grouping and lock it, and where totals sit is now a user setting that reaches the query.

  `createTableRouteLoader` takes `defaultGrouping`, applied when the URL carries no `grouping` param, and `meta.isGroupingLocked`, which fixes the grouping's shape — keys, mode and per-key granularity — while leaving the aggregates editable. The lock is honoured at every surface that reshapes a grouping, the column-header menu included, not only in the settings drawer.

  Totals placement is chosen in the drawer beside the grouping mode, persists across sessions in the UI-flags cookie, and travels in a `totals` search param so it reaches the emitted `ORDER BY` rather than only the rendering. Absent, it is `last` — the placement the query builder already applied, so a route that never offers the choice emits unchanged SQL.

  One behaviour changes for routes that declare a default grouping: clearing the grouping now writes an explicit empty `grouping` param instead of dropping it, so "ungrouped" survives the next navigation. Routes without a default produce byte-identical URLs.

  `isGroupDrillEnabled` is now resolved from the route's own `meta` alongside the other capabilities, so the persisted UI-flags cookie can no longer seed it — its documented contract all along.

- 80be943: The staged aggregates in the settings drawer's Grouping tab can now be dragged
  into any order.

  Each measure gets a drag handle, the same one the Group Keys, Sort and Column
  Order lists have carried all along — the aggregate list was the only staged list
  in the drawer a user could not reorder. The drag stages like every other edit in
  that drawer: nothing navigates until Accept, and Accept still costs a single
  navigation however many edits were staged. Cancel discards a reorder along with
  the rest.

  The order is real state, not a view preference. It rides in the `grouping`
  search param's `agg` array, so a reordered list survives a shared link and a
  reload — including a move that takes one column's measure above another's, which
  is the case the ordered wire format exists for.

  The order a reorder produces is a **permutation** of what was applied: dragging
  can neither introduce an aggregate nor drop one. That matters for a consumer
  seeding the grouping store from a hand-written loader, where an aggregate on a
  column the route does not declare is staged but not rendered — such an entry
  keeps its place rather than being silently un-staged by someone dragging a row
  they can see.

  Each row keeps its share toggle and its remove control, and two measures on one
  column still remove independently: a row is identified by its `(columnKey, fn)`
  pair, which is also what the reorder names.

- 4f8beaa: A Table column can now carry **several aggregate functions at once**. Applying
  `avg` to a column already showing `min` adds to it rather than replacing it, from
  the settings drawer's "Add Aggregate" panel and from the column-header menu
  alike, and the group rows show both — each named, so two numbers in one cell are
  readable.

  Previously the second selection silently discarded the first, and nothing said
  so. The cap was not an oversight: `TableGroupingState.aggregates` was a
  column-to-function map because that was the shape the compact `grouping` URL
  param could carry, and a state the transport cannot express is a state a shared
  link silently loses.

  **The shapes that changed.** `TableGroupingState.aggregates` and `.shares` are
  now ordered lists of `{ columnKey, fn }` records, as are
  `TableMetaState.groupingAggregates` and `.groupingShares`. On the wire, the
  `grouping` param's `agg` and `share` members are ordered arrays of compact
  `"<columnKey>:<fn>"` strings. A consumer building either of those by hand — a
  route with a `defaultGrouping`, or a hand-written loader seeding the grouping
  store — has to move with them.

  **A link written before this reads as ungrouped.** The old `{"agg":{…}}` map is
  outside the new vocabulary, so it refuses the whole payload and the table opens
  flat — the same whole-state refusal every other unreadable `grouping` param gets,
  rather than a half-applied query. Only the `agg` and `share` members are
  affected; a `grouping` param with neither is unchanged.

  **A share names a measure now, not a column.** `sum` and `count` are both
  shareable, so on a column carrying both, a bare column key could not say which
  measure's percentage was meant. Each measure takes its own share toggle, and
  removing one measure prunes only that measure's share.

  **Order is now state.** The aggregate list keeps the order it was built in, that
  order survives the URL round trip, and it is what the staged list renders. A
  column key containing a `:` round-trips correctly: the token is split on its last
  separator and the suffix checked against the closed function vocabulary.

  Sorting and pinning are untouched. They remain single-valued, and keep the
  shared `deriveToggleCommandState`; the aggregate commands got their own
  derivation beside it rather than widening one that sorting also uses.

- 3523f02: A grouped measure can now be shown as a share of the grand total, with a proportional bar.

  Turn it on per aggregate in the settings drawer. Each group row then shows its measure as a percentage beside the number, at every level of a multi-key grouping — leaves, subtotals, and the grand total reading 100%.

  The share is offered on `sum` and `count` and on no other aggregate. The denominator is derived from the rows the read already returned rather than asked of the server, and that is only correct where adding the parts gives the whole: summing each group's `avg` is not the set's average, and summing each group's `count(DISTINCT …)` counts a value once per group it appears in — which would produce shares that still add to 100% while being wrong several times over. ADR-086 carries the measurements.

  Nothing about a share changes the SQL the route emits, so turning one on costs no round trip. It travels in the `grouping` search param with the rest of the configuration, so a shared link opens showing what its author saw; a link naming a share on an aggregate that cannot carry one is refused whole, as every other illegal member of that param already is.

  An absent or zero denominator renders an explicit absence rather than `0.0%` or `NaN`, and the bar is hidden from the accessibility tree because the value it depicts is already text beside it.

- 4a7d18a: The aggregation surfaces stop offering a second Distinct Count, which a grouped
  read cannot carry.

  `@lcabrera/server` budgets a grouped query at one `countDistinct` — it costs a
  per-group tuplesort redone for every grouping set, so a second one repeats the
  most expensive part of the query — and refuses a read carrying more. Nothing on
  this side knew that, so both surfaces let a user apply `Distinct Count` on one
  column and then on another, and answered the second choice with a refused read
  instead of rows. The refusal rendering was working (ADR-068); the offer should
  never have been made.

  **Withheld rather than offered-and-disabled**, the rule the aggregation commands
  already keep — with one deliberate exception. The column that **carries** the
  distinct count goes on being offered it in its own header menu, because that menu
  toggles and the item is the only way to remove it; a rule applied everywhere
  would strand a user with a measure they could apply from the menu and not clear
  from it. The drawer's picker never sees that exception, since it subtracts what
  the column already carries anyway.

  **Where withholding empties the drawer's function control, the control says
  why** — and says something different from the message a fully-measured column
  gets. "This column has them all" sends the user to this column's measures; "only
  one Distinct Count fits in a grouped read" sends them to whichever other column
  holds one, and names a **cost** rather than a prohibition, which is what the cap
  actually is.

  The rule is a property of the whole request rather than of any column, so it does
  not go into the shared per-column predicate: `resolveOfferableAggregates` is
  unchanged, and `resolveAffordableAggregates` composes on top of it, counting
  every column's aggregates together. A `grouping` URL naming two distinct counts
  is now refused by this package's own sanitizer, whole, rather than travelling to
  the server to be refused there — and the store's seed guard refuses the same list,
  which is the boundary a consumer's own loader reaches directly.

  The published surface gains one constant and loses nothing:
  `MAX_TABLE_COUNT_DISTINCT_AGGREGATES`, beside `MAX_TABLE_GROUP_KEYS` on
  `./components/Table/Table.constants`, so a consumer can read the budget its own
  surfaces have to respect. Every util behind it is internal to the Table and none
  is exported.

### Patch Changes

- 7977fd0: A Table column that is currently a **group key** no longer offers aggregation
  functions in its header actions menu.

  A grouped column renders its key's value rather than a measure
  ([ADR-080](https://github.com/luciocabrera/vite-react-compiler/blob/main/docs/decisions/ADR-080-a-group-key-renders-in-its-own-column.md)),
  so the aggregate a user picked there was written to the grouping state and then
  dropped by the rendering — the menu item looked broken. The settings drawer's
  "Add Aggregate" picker already left those columns out, so the two surfaces
  disagreed in the same session.

  Both now resolve "may this column be aggregated, and with what" through one
  predicate, `resolveOfferableAggregates`, which composes the loader-shipped
  catalogue's type legality with group-key membership. Each surface still feeds it
  from its own state — the header menu from the applied grouping, the drawer from
  its staged draft — so the picker keeps reflecting an edit that has not been
  accepted yet.

  Suppression follows the menu's existing shape for an illegal command: the
  functions **and** the "No Aggregate" clear item are absent while the column is a
  key, exactly as they already were for a column the catalogue can aggregate in no
  way. Everything else in that column's menu — sorting, grouping, pinning, hiding
  and Manage Column — is unchanged, and removing the column from the grouping
  brings its aggregation items back.

  This constrains what is _offered_ and nothing else. The grouping configuration
  travels in the URL, so a request can still name one column as both key and
  measure; there the key wins, as it already did.

- 24f6cb8: Fixes a crash that emptied a grouped Table to its error boundary — the grid
  vanished and the route showed its load-failure state, for data that had loaded
  fine.

  Three defects composed, and each is fixed on its own terms.

  **A drill row's marker never reached the cell that renders it.**
  `renderTableBodyPinnedGroup` takes one spread object of per-row fields and
  names each one it forwards; `drillRow` was not among them, so it was dropped
  silently — an excess property survives a spread rather than being rejected.
  Every drill chrome row was therefore read as an ordinary data row, and the
  actions column asked it for a primary key it does not carry. That is the crash
  on the first click of a chevron.

  **A malformed structural row was reclassified as data.**
  `getTableGroupRowSummary` and `getTableDrillRow` answer `undefined` both when a
  row is not chrome and when its marker is chrome but unreadable, and the render
  path could not tell those apart. One member that fails to narrow now blanks the
  row instead of turning a group row into a data row. The validators stay strict
  — a group described by some of its keys is not the group the row holds — and
  `hasTableStructuralMarker` answers the separate question of what the row claims
  to be.

  The reachable trigger for that one is serialization: an aggregate whose value is
  `undefined` loses its `value` key entirely to `JSON.stringify`, and the
  presence check that correctly admits `null` then refuses the whole summary.

  **`resolveCrudRowId` no longer throws.** ADR-062 had already drawn this line for
  row keys — a throw is right for a CRUD link, where a bad id must not reach a
  route, and wrong where the same throw empties the table — and the row-actions
  menu, also on the render path, kept the throwing call. It now answers
  `undefined`, and the menu renders nothing for a row with no resolvable id; any
  custom actions still render, since they act on the row rather than on an id. No
  bad id reaches a route either way, which is the guarantee the throw existed for.

  There is no throwing variant left, because nothing wanted one: the menu is its
  only caller. Consumers reaching for it through a deep import get `undefined`
  where they previously got an exception — it is not part of the published
  surface.

- e50618b: The settings drawer's "Add Aggregate" **function** picker no longer offers a
  function the chosen column already carries.

  Since a column began carrying several aggregates at once, adding one has been an
  append with a duplicate guard, so re-picking an applied function was accepted and
  then changed nothing: the aggregate list stayed as it was and no message
  explained why. That is the same shape as the header-menu defect just fixed — a
  control that takes a choice and does nothing reads as a bug — and the house rule
  is that an illegal command is never offered rather than offered-and-disabled.

  The subtraction is a new drawer-owned derivation, `resolveAddableAggregates`,
  composed **on top of** the shared `resolveOfferableAggregates` rather than folded
  into it. The two offering surfaces deliberately diverge here: the picker only
  ever adds, so an applied function is a choice that cannot change anything, while
  the column header menu **toggles** — there the applied item is the only way to
  remove that aggregate, so it must keep being offered. Teaching the shared
  predicate about applied aggregates would have forced one answer on both, and the
  menu would have lost its clear affordance. Legality still comes from the one
  predicate, so neither surface can disagree about which functions a column
  supports at all.

  Clearing an aggregate puts its function straight back in the picker. A column
  that already carries every function its type supports now says so, in place of
  the function control, instead of presenting an empty list — the column list still
  offers such a column, because that list excludes group keys and unaggregatable
  columns, not exhausted ones. The Add button acts on what the picker currently
  offers, so a selection that stops being addable underneath it — the column is
  staged as a group key, or the function gets applied from elsewhere — can no
  longer be submitted.

- Updated dependencies [ae3022a]
- Updated dependencies [dd82183]
  - @lcabrera/api@0.4.0
  - @lcabrera/utils@0.2.0

## 0.3.0

### Minor Changes

- 6bc1d80: **Breaking:** a table route's request-shaping capabilities are declared once, on
  the loader `meta`, and no longer as props on the view (ADR-063).

  `TableRouteView` and `useTableRoutePage` lose `isKeysetEnabled` and
  `isServerFilterEnabled`. Both flags now live on `TableMetaState`, the channel
  `crud` and `deleteActionPath` already use, and the load-more query reads them
  from the loader data.

  **Why.** A capability that shapes the request is needed on both sides of the
  loader boundary: the loader builds the first page, the view builds every page
  after it. A view prop is invisible to the loader by construction —
  `createTableRouteLoader` runs before any component renders — so a capability
  declared as a prop could never be read by the half that builds the first page.
  Declaring it on `meta` puts it where both halves can reach it.

  **What this does not do.** It relocates the declaration; it does not wire the
  loader to consume it. A route's `fetchPage` still decides for itself what the
  first page sends, so a loader that forwards `filters` unconditionally keeps
  doing so whatever the flag says. Making the loader read its own capability is
  follow-up work, and until it lands the two halves of a route must still be kept
  consistent by hand.

  **Migration.** A consumer that passed neither prop does nothing: absent meta
  reproduces the previous `false` default exactly, so the request shape is
  unchanged. A consumer that passed either prop moves it to the loader for the same
  route and deletes it from the component:

  ```ts
  // before — the loader
  export const loader = createTableRouteLoader<Row, RowResponse>({
    /* … */
    meta: { crud: CRUD },
  });
  ```

  ```tsx
  // before — the component
  <TableRouteView<Row, RowResponse>
    fetchPage={fetchRowsPage}
    isKeysetEnabled
    isServerFilterEnabled
  />
  ```

  ```ts
  // after — the loader carries the capability
  export const loader = createTableRouteLoader<Row, RowResponse>({
    /* … */
    meta: { crud: CRUD, isKeysetEnabled: true, isServerFilterEnabled: true },
  });
  ```

  ```tsx
  // after — the component declares only what it alone can supply
  <TableRouteView<Row, RowResponse> fetchPage={fetchRowsPage} />
  ```

  A hand-written loader puts the same two keys on the `metaState` it returns.
  Nothing else moves — both `TableRouteView` and `useTableRoutePage` already
  require loader data of this shape, so every affected consumer has a loader to
  move the flag to. The removed props are a compile error naming the prop, so the
  failure mode at upgrade is a build break, not a silent change of behaviour.

  **One type narrowing comes with that.** `createTableRouteLoader` now resolves
  both capabilities itself, so `metaState.isKeysetEnabled` and
  `metaState.isServerFilterEnabled` are always present and typed `boolean` rather
  than `boolean | undefined`. A consumer only reading `metaState` gains a
  non-optional field and needs no change. A consumer annotating a hand-written
  loader as `TableRouteLoaderData<…>` must declare both keys — which is exactly
  what the migration above already asks that consumer to do.

  **Absent still means off.** A route that declares no capability meta sends
  exactly what one declaring both `false` sends. That was ADR-056's safety
  property — the flags default off so that adopting the generic view cannot change
  a route's request shape by accident — and it is carried over unchanged, because
  sending a `filter` to an endpoint that ignores it appends unfiltered rows to a
  filtered table.

- cffd762: `@lcabrera/ui` gains `toQuerySort` (`@lcabrera/ui/routing/shared/toQuerySort.util`) —
  the sorting counterpart to `@lcabrera/server`'s `toQueryFilters`. It renames a
  table `SortingState` to the `{ column, direction }` shape a paginated endpoint's
  ORDER BY takes, and its result is structurally assignable to that package's
  `QuerySort` with no adapter, so a client-safe package stays out of a Node-only
  one's dependency graph (ADR-039).

  It composes the existing `sanitizeSorting`, so the entries a sort cannot use —
  the UI-only `actions` column, and any column with no direction — are dropped
  rather than defaulted. That keeps the result the same length and order as the
  keyset cursor tuple `toKeysetCursorValues` builds from the same sorting; a
  mismatch between the two costs the cursor and the page falls back to counting
  rows.

  Additive only — no existing export changes.

- e8cc16d: One generic data path for a paginated table route, replacing three hand-written
  copies of it (ADR-056).

  **`@lcabrera/api`** gains `createPaginatedFetcher` (`@lcabrera/api/http/create-paginated-fetcher.util`)
  and the shared paginated-read contract (`@lcabrera/api/http/http.types`:
  `PaginatedSort`, `PaginatedQuery`, `PaginatedFetchArgs`). The factory takes a
  path, a required response type guard and an optional base-URL strategy, and
  returns a fetcher; it composes the existing `buildPaginatedQueryParams` and
  `fetchAndValidate` and adds no HTTP behaviour of its own. The guard is required
  because an unvalidated page is a cast, and a wrong cast surfaces as a render
  crash several layers from the response that caused it.

  **`@lcabrera/ui`** gains the view-side counterpart to `createTableRouteLoader`:

  - `TableRouteView` — a whole table route's view. Reads the loader data, wires
    load-more, defaults `dataSelector`/`dataTotalSelector`, renders `TableLayout`.
  - `useTableRoutePage` — the same wiring without the JSX, for a route that needs
    its own markup around the table.
  - `buildTablePageQuery` and `toKeysetCursorValues`
    (`@lcabrera/ui/routing/shared`) — the client-side mirror of the sort
    composition `createTableRouteLoader` performs server-side.
  - `TableRouteLoaderData` (from `createTableRouteLoader.util`) and
    `TablePageResponse` (from the root barrel).

  `filter` and keyset `cursor` are **opt-in**, defaulting to off, because they
  describe what the endpoint understands. Sending a `cursor` an endpoint ignores
  is noise; sending a `filter` it ignores appends unfiltered rows to a filtered
  table. Both are declared on the loader `meta` as `isServerFilterEnabled` and
  `isKeysetEnabled` (ADR-063) — see the entry for that change in this release.

  Additive only — every existing export keeps its signature. One internal
  correctness fix rides along: `readTableLoaderStateFromRequest` was casting
  `columnOrder`/`columnVisibility` to `keyof TData` where every sibling cast used
  the proper state type, so both now use `ColumnOrderState`/`ColumnVisibilityState`.

- 12f14dd: Give the Table grid semantics and a keyboard.

  The Table is styled as a CSS grid so that row virtualization works, and that
  takes every row and cell out of the table formatting context — a browser drops
  an element's implicit table role along with its table `display`, so assistive
  technology saw a pile of generic containers. It also had no way to be operated
  from the keyboard.

  The grid now declares its roles explicitly (`grid`, `row`, `columnheader`,
  `gridcell`), reports `aria-rowcount` over the whole dataset and `aria-rowindex`
  as each row's absolute position in it, and announces sort state through
  `aria-sort` on every sortable header. Virtualization spacer rows stay hidden
  from the accessibility tree.

  Exactly one element carries `tabIndex={0}` at any time, so the grid is a single
  stop in the page's tab order and is re-entered where it was left. Arrow keys
  move one cell, `Home`/`End` move within the row, `Ctrl`/`Cmd` with either moves
  to the first or last cell of the grid, and `PageUp`/`PageDown` move by a
  viewport of rows. A move whose target is outside the rendered window scrolls it
  into view first.

  Focus is held as data — a data-derived row key plus a column key — rather than
  read back from `document.activeElement`, so a focused row that scrolls out of
  the virtualization window and back keeps its focus instead of dropping it to the
  document body and silently killing navigation.

  The grid's ARIA attributes are applied after forwarded props, so a consumer
  cannot replace `role`, `scope`, `aria-sort` or `aria-rowcount` by passing one —
  they are the only source of semantics the Table's CSS has stripped, so they are
  a contract rather than a default.

  **Behaviour change for consumers:** the column resize splitter is no longer its
  own tab stop (`tabIndex` is now `-1`). A grid has one roving tab stop, and one
  splitter per column is what that replaces; keyboard access to column width is
  provided by the column's actions menu. Consumers asserting on the splitter's tab
  order, or on the Table's rendered ARIA attributes, will need to update those
  expectations.

- acea1bd: Row grouping supports several keys at once, and which aggregates a column may
  take is now decided by that column's real Postgres type rather than by its
  declared `dataType`.

  **What is new**

  - **Multi-key grouping** up to `MAX_TABLE_GROUP_KEYS`, refused beyond it. The
    key order is the grouped query's nesting order, so it is preserved
    end to end and a reorder is a real edit.
  - **Aggregate selection**, one aggregate per column, offered from the
    catalogue's per-column answer. A menu shaped from `TableColumn.dataType`
    offers `sum` on a `numeric` it reports as `string` and hides it on the one
    column that can take it; this reads the real type instead (ADR-058).
  - **A Grouping tab** in the table settings drawer, present only where the route
    declared `isGroupingEnabled`.
  - `createTableRouteLoader` takes an optional `resolveGroupingCapabilities`, and
    ships its answer on `metaState.groupingCapabilities` — spread last and
    unconditionally, so a client-controlled cookie cannot seed it (ADR-063).
  - `@lcabrera/server` exports `db/group-query-builder/group-query-builder.constants`.

  **What this deliberately does not do**

  - **Filtered aggregates are deferred.** The compact `grouping` search param
    carries a column-to-function map with no slot for a per-aggregate filter or
    alias, so a filtered aggregate cannot round-trip through the transport the
    whole grouping configuration travels in. Every path `@lcabrera/ui` owns is
    closed to one — no menu entry, no command, and no state the grouping store can
    hold describes it. `GroupAggregate.filters` still exists on
    `@lcabrera/server`, so a consumer calling `selectGroupedRows` directly can
    still build a filtered aggregate: what is closed is reaching one through the
    table, not the capability itself. Lifting the deferral means extending the
    param first.
  - **A group key or aggregate the database catalogue refuses still raises.** Both
    menus are built from the resolved capabilities, so the table cannot offer one;
    a request assembled by hand reaches `assertGroupKeys` /
    `assertGroupAggregates` and throws. Rendering that refusal instead is tracked
    separately, and `groupingCapabilities` carries `canGroup` and the refusal
    reason for it.

  **Breaking, for a consumer of `@lcabrera/ui`**

  - `TableGroupRowSummary` replaces `columnKey`/`label` with `path`, an ordered
    list of `{ columnKey, label }`, and adds `aggregates`. A single-key grouping
    is the one-element case. A route that builds group rows itself has to build
    the new shape; `getTableGroupRowSummary` refuses the old one rather than
    rendering half a group heading.
  - `TableGroupingState` gains a required `aggregates` map.
  - `createTableRouteLoader`'s loader is now `async`, and the `grouping` it hands
    `fetchPage` is a `TableGroupingState` rather than a `readonly string[]`.
    `TableRouteLoaderData` is unchanged for consumers — it awaits the return — but
    a route that called the loader directly must await it.

- bba248b: A read the endpoint **refused** is now visible instead of arriving as an empty
  table, and a group key the database will not accept is no longer offered.

  **The empty body says which of the two things happened.** A table with no rows
  used to give one sentence — "No records match the current view" — which is a
  claim about the filters and is simply false when the database declined to run the
  query. `TablePageResponse` gains an optional `error`, `TableRouteView` defaults
  its new `dataErrorSelector` to it, and the empty body now composes a heading from
  the table's own column label over the endpoint's own sentence: _Grouping by Total
  Amount was refused — Column "total_amount" is not a legal group key:
  too-many-distinct._ The recovery offered follows the same fact: **Clear
  grouping** for a refused grouping, since revalidating sends the same keys and is
  refused again, and **Retry** otherwise — a cancelled or failed read can succeed
  on a second attempt.

  The heading names the column only for `column-not-groupable`, the one refusal
  whose column _is_ the refused group key. A refusal on the estimated row bound
  names the **widest** key rather than the one just picked, an illegal aggregate
  names an aggregated column, and `unknown-column` covers both roles — so those get
  _This grouping was refused_, and the endpoint's sentence names the column in the
  role it actually plays.

  **The grouping menus narrow to the catalogue.** `TableColumn.isGroupable`
  defaults to `true` and is the consumer's declaration; whether a column can
  actually be a group key depends on its real Postgres type and its distinct-value
  statistics, which the loader already ships on
  `TableMetaState.groupingCapabilities`. The header menu's "Group by This" and the
  settings drawer's add-key list now resolve both through the new
  `resolveGroupKeyAvailability`, so a refused column is disabled (with the reason in
  its `title`) or left out rather than offered. An **absent** capability leaves the
  declared answer standing, so a route that ships no capability map is unaffected —
  and a **consumer opt-out wins with no reason attached**, because
  `isGroupable: false` is the table's own decision rather than anything the
  endpoint said.

  A key that is already applied stays removable from the header menu — under a
  refusal and at the depth cap alike — because a URL can seed a grouping the
  catalogue refuses today.

  **New public surface.**

  - `TableResponseError` and `TableGroupingRefusalReason` on `Table.types` — the
    client-safe twin of `@lcabrera/server`'s `SerializableDbError`, duplicated
    rather than imported (ADR-038/039) and pinned in both directions by a contract
    test.
  - `dataErrorSelector` on `TableProps`, `TableLayoutProps` and
    `TableRouteViewProps`; `error` on `TablePageResponse`.
  - `useGetTableDataError` and `TableDataState.error`.
  - `resolveGroupKeyAvailability` and `TABLE_GROUP_KEY_REFUSAL_LABELS`.

  **Behavioural changes a consumer can trip on.**

  - `TableDataState.error` is **required and nullable**, not optional, and
    `getInitialDataState` always emits the key — the provider re-seeds through a
    shallow merge, so an omitted key would leave a stale refusal on screen.
  - A route reading its rows with a custom `dataSelector` should pass a
    `dataErrorSelector` too; without one its refusals stay invisible, exactly as
    before.
  - An endpoint whose fetch **rejects** on a refusal still reaches the route error
    boundary. Return the refusal as data to get the new surface.
  - The clear-grouping recovery dispatches through the grouping write path, so a
    tree rendering a refused grouping needs a `NotificationProvider` (already
    supplied by `AppProviders`). An ordinary empty table needs nothing new.
  - `TableEmptyStateMessage.stylex.ts` is a **new** StyleX module; the existing
    `TableEmptyState.stylex.ts` keeps its path, so no themed variable is renamed.

- 4bb6657: Retire four table seams that were wired to nothing.

  Each was a reader with no writer, a knob with nothing to configure, or a helper
  with no caller — and each sat somewhere a reader would reasonably take for the
  intended home of new table state. Removing them is cheaper than keeping them
  plausible.

  **The `<persistenceKey>-tableState` URL param is gone.** `createTableRouteLoader`
  (via `readTableLoaderStateFromRequest`) decoded a Base64 envelope from that param
  and let its `columnOrder` / `columnVisibility` win over the cookie. Nothing wrote
  it: the persist-cookie flow (ADR-010) gives those two slices no `searchParamKey`,
  and the encoder that could produce the envelope was never part of the package's
  `exports`. Column order and visibility now come from the cookie only, which is
  the channel that has always written them, and `sorting` / `filters` remain the
  URL-borne slices they already were. **Breaking if you hand-wrote that param** —
  there was no supported way to produce it, and the loader now ignores it.

  **`columnOverscan` is gone from `TableMetaState`**, along with the
  `DEFAULT_COLUMN_OVERSCAN` constant on `./components/Table/Table.constants` and
  the matching `getInitialMetaState` option. The table virtualizes rows, not
  columns; every column in view is rendered, so an overscan count for them
  configured nothing. **Breaking if you set it** — the field is a compile error
  naming itself, and there is no replacement, because there was never a behaviour
  behind it. Row overscan (`overscan` / `DEFAULT_OVERSCAN`) is untouched.

  **Three column selectors and one meta selector are gone** —
  `useGetEffectiveColumns`, `useGetNormalizedColumnFilters`,
  `useGetStaticColumnKeys` and `useGetTableColumnOverscan`. None was reachable from
  outside the package: the selector barrels never exported them and no `exports`
  subpath reaches them. The state they read is untouched, so a selector can be
  reintroduced the day something renders from it.

  **The `getTotalVisibleColumnCount` helper is gone.** It computed a spacer-row
  `colSpan`; `SpacerRow` derives that itself from `useGetPinnedColumnPartition`.
  It was module-internal and had no `exports` subpath.

- b882b3a: **Breaking:** a grouped grid renders a hierarchy column instead of a spanning
  banner, rollup emits subtotals and a grand total, and an aggregate sort that
  would rank an ancestor is refused rather than silently demoted (ADR-065).

  ## What a grouped table looks like now

  A group row is a full row of cells, not a banner. The grid injects its own
  **hierarchy column** — left-pinned, first, labelled with the group keys in
  nesting order, and absent from the column-order drawer — and the group's label
  sits there indented by depth. Every other column renders that group's selected
  aggregate under its own header, or an em dash at reduced opacity where no
  aggregate was selected. A data column that is currently a group key renders
  blank on its detail rows, because the group row above already states it.

  Three things follow that were not previously possible: a group row's cells are
  ordinary `role="gridcell"` cells, so the roving tab stop reaches them; a
  subtotal has somewhere to put its measures; and every row of a grouped body
  exposes the same cell count.

  ## Rollup

  `TableGroupingState` gains a `mode` — `flat` (today's single grouping set) or
  `rollup` (one set per prefix of the key list, plus the grand total). It travels
  in the `grouping` search param, is chosen in the settings drawer's Grouping tab,
  and reaches the query descriptor. **`flat` is the default and is omitted from
  the param**, so a link written before this release still reads and a table left
  on the default emits the string it always did.

  Under a rollup, a real data NULL and a structural subtotal are textually
  identical and only `GROUPING()` separates them. The grid tells them apart by
  depth and label: a real NULL renders at its own child depth with the key's own
  label, while the subtotal renders one level shallower, in bold, as
  `<level> total`. The grand total is the row with no key at all.

  An aggregated cell whose column carries an active filter now renders an
  indicator. A `WHERE` filter runs before aggregation, so a total over a filtered
  column covers only the rows that survived it — correct SQL, and a number that
  lies by omission unless the cell says so.

  ## `@lcabrera/server`: the ordering, and one refusal

  `buildGroupOrderByClause` splices an aggregate sort into the **innermost** level
  — after `GROUPING(kₙ)`, ahead of `kₙ`'s own value term, which stays last as the
  tiebreak. Appending it after every key term, which is what this replaces, emits
  a term that can never fire: within a grouping set the key columns already
  identify the row, so the sort was accepted, emitted and dead.

  An aggregate entry listed **ahead of** a key entry now throws at construction
  rather than being reordered behind it. Ranking parents by their own totals needs
  the parent's aggregate on the child row (`sum(…) OVER (PARTITION BY k₁)`) and is
  not expressible here; a refusal is the only answer that cannot be mistaken for
  having worked.

  A single flat grouping set still emits ordering identical to
  `buildOrderByClause`'s, and no `NULLS` keyword is emitted in any mode.

  ## Migration

  **`TableGroupingState` gains a required `mode`.** Every construction site is a
  compile error naming the field. A consumer that has never wanted rollup adds
  `mode: 'flat'`, which reproduces the previous behaviour exactly.

  **`TableGroupRowSummary` gains a required `isSubtotal`,** and `path` now holds
  only the keys a row's grouping set actually grouped by. A route building
  summaries by hand sets `isSubtotal: false` and keeps its full path to reproduce
  the previous behaviour; a route decoding a rollup drops the rolled-up keys from
  `path` and sets the flag from the mask. `getTableGroupRowSummary` refuses a
  summary without the flag, and — deliberately — now **accepts an empty `path`**,
  which it previously refused: that is the grand total, the one row a rollup exists
  to produce.

  **`TableGroupHeaderRow` is deleted.** It rendered the banner and has no
  surviving configuration; a group row is now rendered by `TableBodyRows` through
  the same cell pipeline every other row takes. It was a private delegate and was
  not exported from the package root.

  **`deriveColumnViewState` and `getPinnedDerivedColumnsState` take a required
  `groupingKeys`.** Both are exported from `@lcabrera/ui`; a caller that does not
  group passes `[]`. It is required rather than defaulted so that a re-derivation
  which forgets it is a compile error instead of a hierarchy column that silently
  disappears on the next pin or hide.

  **A grouped route's loader meta gains `groupingMode`,** written by
  `createTableRouteLoader`. A hand-written loader that omits it gets `flat`.

- d58fe17: Drop the unconsumed `key` field from `createTableRouteLoader`'s loader data.

  The factory returned `key`, a concatenation of the `sorting` and `filters` URL
  params, with a comment stating that React Router remounted the Suspense boundary
  from it. Nothing read it — not `useTableRoutePage`, not `TableRouteView`, not any
  route component — and React Router reads no loader field by that name. The
  remount it described already happens for a different reason: a navigation re-runs
  the loader, so `TableDataResolver`'s `use()` receives a promise it has not seen
  and suspends again.

  It was also defective on its own terms: the two params were concatenated with no
  delimiter, so distinct sort/filter pairs could produce the same string.

  **Breaking if you read it.** `TableRouteLoaderData` is inferred from the
  factory's return, so the field is gone from the type for every table route at
  once. A consumer destructuring `key` from `useLoaderData` no longer compiles.
  Nothing in this repo did, and there is no replacement to migrate to — the value
  was never wired to anything.

- 4912086: The Table can group rows server-side by one column, end to end.

  A route opts in with one flag on its loader `meta` — `isGroupingEnabled: true`,
  the same channel `crud`, `isKeysetEnabled` and `isServerFilterEnabled` already
  use (ADR-063). From that flag, `createTableRouteLoader` reads a `grouping` search
  param, sanitizes the keys against the route's own columns, seeds the table's
  grouping state, and hands the keys to the route's `fetchPage` alongside the
  filters and effective sort it already receives. Absent means off: a route that
  declares nothing ignores the param entirely.

  **What ships**

  - `isGroupable` joins the column capabilities resolved by
    `resolveColumnCapabilities`, defaulting to `true` like its siblings, so a route
    marks a column ungroupable rather than marking every other one groupable. The
    row-actions column declares `isGroupable: false` for itself.
  - A `grouping` search param in the same plain compact JSON as `sorting` and
    `filters` — `{"keys":["order_status"]}` — so a grouped view is shareable and
    restores in a fresh tab (ADR-061). It rides the existing persist-cookie flow;
    no new route and no new mechanism.
  - A grouping store on the Table's **config** context, with
    `useGetTableGroupingKeys` and `useSetTableGrouping`. It is on the config
    context deliberately: a grouping change causes a navigation, and the data
    context is re-created by that navigation, so state placed there would be wiped
    by its own effect.
  - Two commands in the column header menu — "Group by This" and "Clear Grouping" —
    rendered only when the route declared the capability, with `GroupRowsIcon` and
    `UngroupRowsIcon` added to the icon family.
  - `TableGroupHeaderRow`, which renders one group as an ordinary body row. It
    composes `TableRow`, so it paints at the store's `rowHeight` and the
    virtualization window arithmetic holds unchanged under grouping.
  - `TableGroupRowSummary` / `TableGroupRow` and `TABLE_GROUP_ROW_FIELD` — the
    contract a route's grouped read writes and the table reads. The renderer asks
    each **row** whether it is a group rather than asking the configuration, so a
    group row and a detail row can arrive in the same result.
  - Row identity for group rows, derived from the group's own key and value with a
    third disjoint prefix, so a grouped result does not fall back to positional
    keys (ADR-062).

  **A malformed `grouping` param yields a flat table, not a half-applied query.**
  The codec admits one member named `keys` holding strings and refuses the whole
  payload for anything else; the loader-side sanitizer then refuses the whole list
  if one key is not a groupable column of that route, or if a key repeats. Key
  order is the query's nesting order, so dropping one key silently would answer a
  different question from the one the URL describes.

  **Additive for existing consumers.** A route that declares no grouping meta
  renders the same header menu it did before, returns the same loader fields, and
  sends the same request. `TableMetaState` gains two optional members
  (`groupingKeys`, `isGroupingEnabled`) and `TableColumn` one (`isGroupable`);
  `resolveColumnCapabilities` returns one more resolved flag, which is a widening
  for anything destructuring it.

  **Not in this release:** multi-key grouping, choosing aggregates, rollup and cube
  emission, expanding and collapsing groups, and the settings-drawer section. The
  grouped read applies a fixed `count(*)` per group.

- bd3b6a8: Let a grouped Table expand and collapse, and announce itself as a tree.

  A grouped result rendered every level at once and could not be folded, so a deep
  grouping was unreadable on screen and unusable from the keyboard. Group rows now
  expand and collapse, and the grid upgrades to `role="treegrid"` while its rows
  are a tree.

  Expansion is keyed by **group path**, never by row index. That is what lets it
  be re-applied after the loader re-runs: a sort change reorders rows without
  touching any group's key values, so every collapse survives it, while a filter
  change that removes a group drops that path rather than leaving it to
  re-collapse the group later if a filter brings it back. It is client state and
  does not travel in the URL, so a shared link carries the analysis and not the
  reading position.

  The tree defaults to fully expanded. A grouped read returns whole, so every
  level is already in memory by the time the grid paints it — collapsing by
  default would hide data that has already been fetched and save nothing.

  Every row of a tree states its `aria-level`, `aria-posinset` and `aria-setsize`,
  group rows and detail rows alike, and `aria-expanded` appears only on a row that
  actually has children. A row's level comes from its group's own path rather than
  from its position among the rows. `ArrowRight` expands a collapsed group and
  `ArrowLeft` collapses an open one; on a row already in that state both keys stay
  ordinary cell navigation, so nothing is lost and the fallback is one more press.

  Collapsing changes the row count and never the row height, so the virtualization
  height invariant holds in both states: `<tbody>`, both spacers, `aria-rowcount`,
  every `aria-rowindex` and the focus model's row index all count the rows a
  collapse leaves standing. When a collapse hides the row holding focus, focus
  moves to the collapsed group row — its nearest surviving ancestor — rather than
  to whatever row shifted up into the vacated index, which is usually a row in a
  different group.

  **For consumers:** a grouped Table's `role` is now `treegrid` rather than
  `grid`, and its `aria-rowcount` counts visible rows while grouping is applied.
  Tests querying `getByRole('grid')` against a grouped table, or asserting a row
  count over the whole dataset, need updating. An ungrouped Table is unchanged in
  every respect, down to the rendered markup.

- 46358a0: Make the package resolvable, and give it a deliberate public surface.

  **The package could not be imported.** Its `exports` map carried eight wildcards
  (`./components/*`, `./contexts/*`, `./hooks/*`, `./routing/*`, `./types/*`,
  `./utils/*`, `./entry/*`, `./design-system/*`), and a wildcard target is not a
  file: `./components/*` → `./src/components/*` maps `components/Button` to a
  _directory_, and `components/Table/Table.types` to a path with no `.ts` on it.
  `exports` resolution does no extension search and no directory-index lookup, so
  neither resolves. Because the package ships source, its own files self-referenced
  through that map — so importing even the bare entry produced 105 unresolved
  modules from inside the package.

  **Internals now resolve through `#ui/*`**, declared in the new `imports` field.
  A `#` specifier is package-internal by specification, so it is invisible to you
  and cannot become accidental public API.

  **`exports` now names every public subpath explicitly**, each mapped to a
  concrete file, with no wildcard. If you imported a path that is not listed, it
  never resolved for you in the first place — this cannot break a working import.
  The `api-surface` snapshot went from 19 tracked subpaths to 61 as a result.

  **One change to your build config**, and it is a removal. The StyleX plugin no
  longer needs the alias the README used to prescribe:

  ```diff
  - stylex.vite({
  -   aliases: { '@lcabrera/ui/*': [`${uiSrc}*`] },
  -   useCSSLayers: true,
  - }),
  + stylex.vite({ useCSSLayers: true }),
  ```

  The alias existed to paper over the broken map; `#ui/*` resolves through the
  package's own manifest instead. Everything else about consuming the package is
  unchanged — you still compile its source and still run the StyleX plugin over it.

### Patch Changes

- 9e92e69: The table settings drawer's Grouping tab stages its edits and applies them on
  Accept, like every other section in that drawer.

  Previously each edit wrote the live grouping store as it was made. Two things
  followed: **Cancel did not cancel** — the edits were already applied — and,
  because grouping configuration is URL state, every toggle wrote the `grouping`
  search param and re-ran the loader, so expressing one intent with five edits
  cost five navigations and five grouped queries.

  **What changes**

  - Adding, removing or reordering a group key, adding or removing an aggregate,
    and the section's Clear button all write a drawer-local draft. Nothing
    navigates until Accept.
  - **Accept applies the whole grouping configuration in exactly one navigation**,
    however many edits were staged. It rides in the same persistence write as the
    staged column state, because both submit through one fetcher and a second
    submission would abort the first.
  - Cancel restores the grouping the table had when the drawer opened, with no
    navigation and no loader run. Re-opening the drawer shows the live grouping.

  **What is unchanged**

  - The column-header grouping menu still applies immediately. It is a direct
    action with no Accept to wait for, and that was never the problem.
  - The `grouping` search-param shape, the URL contract and the grouped query are
    untouched.

  **For a consumer calling the internals directly**

  None of the following is reachable from a published entry point — the `exports`
  map has no path into `components/Table/contexts/TableConfig/grouping`, and
  `components/Table`'s barrel re-exports only `Table` plus a curated type list —
  so a consumer on the documented surface is unaffected. A consumer reaching past
  it by deep import is not:

  - `useBatchSetTableSettings` now takes `{ grouping, settings }` rather than the
    settings object alone, so the one Accept write can carry both.
  - `useSetTableGroupKeys` and `useGetTableGroupingAggregates` are removed. The
    drawer was their last caller and it now stages instead. The live store keeps
    `useToggleTableGroupKey`, `useSetTableColumnAggregate`,
    `useClearTableGrouping`, `useGetTableGroupingKeys` and
    `useGetTableColumnAggregate`, which the column-header menu still uses.

- 5420afb: Table actions menus match the settings drawer's surface, and their section rules
  are evenly spaced.

  Both menus built on `TableActionsPopover` — the column-header sort/pin/hide menu
  and the row-actions menu — rendered on a hardcoded opaque `#0f172a` panel that
  explicitly opted out of the glass treatment (`backdropFilter: 'none'`), so a menu
  opened next to the settings drawer read as a different material entirely. The
  panel now composes `surfaceStyles.glassPanel`, a new recipe holding the blur +
  translucent fill that `SidePanel` previously inlined; `SidePanel` composes the
  same recipe, so the two cannot drift apart. Its border moves to `borderPrimary`
  to match the drawer's chrome.

  Section rules were a `border-top` on the first item of the following section,
  which left roughly 8px of space above the rule and none below it. They are now
  `TableActionsPopoverSeparator` elements — standalone flex children, so the
  menu's own `gap` spaces them equally on both sides. Consumers passing
  `customActions` to `TableRowActionsMenu` get the same rule above their content
  as before, with symmetric spacing.

  `SidePanel` renders identically; the recipe extraction is a refactor.

- 5ca4fa2: Table body rows are keyed by data, not by array position.

  Every body row was keyed by its index in the data array, so React reused a row's
  DOM node for whatever row happened to land at that position after a sort, a
  filter or a virtualization scroll. Rows now take their key from the columns
  marked `isPrimaryKey`, which is what makes a row's identity survive a reorder —
  the prerequisite for stable focus, selection and grouping.

  Deriving a key can fail: a table may declare no primary key, a primary-key value
  may not be a scalar, or it may be a non-finite number. Each of those degrades to
  an index-derived key rather than throwing, because a key is needed for every row
  on every render and a throw on the render path would empty the whole table. The
  two kinds of key are prefixed distinctly, so a row whose primary key is literally
  the text of some row's index stays distinguishable from that row.

  Keys are built with `JSON.stringify` rather than by joining encoded values, which
  matters for three kinds of id: one containing an unpaired surrogate (which
  `encodeURIComponent` rejects outright), a composite id whose values contain the
  delimiter, and an id column that arrives as numbers on one page and strings on
  another. Any of the three would otherwise produce a crash or two rows sharing a
  key.

  A table whose columns declare no primary key is unchanged: its rows keep exactly
  the positional identity they had.

- 7732e5f: The tooltip arrow now carries the tooltip's own border. It was a bare filled
  square, so the surface outline stopped at the box edge and the tip below it read
  as a detached triangle.

  Each placement borders only the two edges that end up outside the tooltip body;
  the two buried under it stay borderless so no seam shows through.

- b1d963b: URL state params are now read back through a codec with an explicit **refusal
  contract**: a param the codec does not recognise yields no state at all, rather
  than partly applied state or a value typed as valid while holding something
  else.

  This changes what a malformed or hand-edited URL does, so it is worth knowing
  before upgrading. The behaviour is unchanged for every param this library
  produces — only params that never round-tripped through it are affected.

  - **`sorting`** — a direction outside `asc`/`desc` used to be cast straight to
    the compact sorting type with no check, so `?sorting={"name":"asc","age":"x"}`
    produced two sort entries and `age`'s direction was typed as a valid direction
    while holding `"x"`. It now yields an unsorted table. The whole sort is
    dropped, including the entries that were fine, because a half-applied sort
    reorders a shared link's rows while still looking like the sort that was
    linked.
  - **`filters`** — a param that is not a column-keyed object is now refused
    whole. Previously a JSON array such as `[["ct","hello"]]` was read with array
    indexes as column keys, producing a filter on a column named `0`. Inside a
    recognised object, an unrecognised filter value still drops just that column,
    as before.
  - **`<persistenceKey>-tableState`** — a Base64 payload that decodes to an array
    or a scalar is now refused. Previously it was returned as if it were a state
    object.

  Undecodable Base64, malformed JSON and unrecognised tokens all degrade to the
  declared fallback instead of throwing, so a hand-edited URL never fails a loader.

  **A debug-log leak is closed at the same time, deliberately.** These readers each
  used to pass the caught error to `logger.debug`, and V8 embeds the input in a
  `JSON.parse` SyntaxError message — so a malformed param echoed its leading
  characters into the log, and `filters` carries user-entered text. The log now
  records the failure _kind_ (`SyntaxError`, `InvalidCharacterError`) beside the
  codec name, and never the value. This is fixed here rather than separately
  because consolidating three readers into one codec put all three call sites on a
  single line. It was only ever reachable in a debug-enabled non-production build,
  since `logger.debug` compiles to a no-op under `import.meta.env.PROD`.

  Consumers using the exported helpers unchanged need do nothing. Anyone
  constructing these params by hand should make sure the values match the
  documented compact shapes, since a near-miss is now dropped instead of partly
  honoured.

- 7a32aa5: Fix two `VirtualSelect` dropdown defects.

  The dropdown no longer renders in the viewport's top-left corner when it is the
  operator picker in the Table column-settings drawer. `customStylex` is now
  composed **before** the dropdown's own positioning styles, so it can never
  override where the list goes — a popover that is not absolutely positioned still
  sits in the top layer, where it lays out against the initial containing block
  rather than its trigger. The floating variant's surface styling (elevation,
  borders, padding) is composed **before** `customStylex` and stays overridable, so
  this restricts placement only.

  Scrolling the option list no longer closes the dropdown. The dismiss-on-scroll
  listener runs on `window` in the capture phase, which puts it on the path of a
  scroll from every element — including the list itself — so it now ignores
  scrolls originating inside the dropdown. `VirtualList` scroll containers also set
  `overscroll-behavior: contain`, so reaching the end of the list no longer chains
  the scroll to the surrounding drawer, and dismissal dispatches a close rather
  than a toggle, which a busy list used to suppress.

- ea57e69: Radio option cards now carry the same surface as the settings drawer's draggable
  rows — a translucent fill that lifts on hover — instead of sitting transparent
  with no pointer feedback. The keyboard focus ring that `appearance: none` had
  stripped from the radio input is restored.

  That surface was written out verbatim in `DraggableListItem` and `FilterItem`; it
  is now the shared `surfaceStyles.interactiveCard` recipe, exported from
  `@lcabrera/ui/design-system/tokens/surfaces.stylex`. The draggable row's emitted
  CSS is unchanged; the filter item gains the fill/border transition it was missing.

  Affects every `RadioOptionGroup` consumer: the pin-side and conflict modals, the
  Settings radio sections, and `RadioField` in the Form builder.

- Updated dependencies [5af634d]
- Updated dependencies [e8cc16d]
- Updated dependencies [8bb2a24]
  - @lcabrera/api@0.3.0
  - @lcabrera/utils@0.2.0

## 0.2.0

### Minor Changes

- ff2c9cb: **Breaking:** `AppProviders` reads the root loader's `theme` and `globalSettings`
  itself, and loses the `initialTheme` and `globalSettings` props that used to
  carry them. It is the only component that consumed those values, so a caller
  reading them existed purely to name them again — the same call
  `PATTERNS.md` §"Thin Shell + Self-Connected Delegates" makes everywhere else in
  the package.

  Nothing changes for an app on `RootComponent`, which is where this seam lived.
  A hand-composed root drops the two props:

  ```tsx
  // before
  <AppProviders appId={APP_ID} globalSettings={globalSettings} initialTheme={theme}>

  // after — AppProviders reads both from the root loader
  <AppProviders appId={APP_ID}>
  ```

  `useLoaderData` returns `undefined` for a route with no loader, so a root route
  without one still falls back to `defaultTheme` rather than failing. The loader's
  shape is unchanged: `getRootLoaderData` (`@lcabrera/ui/routing/shared`) already
  returns a superset of what is read.

  The type describing that shape moved with the read and was renamed to match its
  new owner — `RootComponentLoaderData`
  (`@lcabrera/ui/components/RootComponent/RootComponent.types`) is now
  `AppProvidersLoaderData`
  (`@lcabrera/ui/components/AppProviders/AppProviders.types`). Neither name is
  exported from the package root.

- fbf9d05: `dataTotalSelector` may now return `undefined`, and the Table keeps the total it
  already holds when it does. The total of a filtered set cannot change within a
  scroll session, so re-counting it on every load-more page is work with a known
  answer — a server can now count once, on the first page, and omit it thereafter.

  Existing selectors are unaffected: returning a `number` (including `0`) still
  sets the total exactly as before, and a table with no selector still falls back
  to the number of loaded rows.

  `Pagination` also gains an optional `lastRow` and a `TData` type parameter
  (defaulting to `unknown`, so a bare `Pagination` still means what it did).
  `onLoadMore` now receives the last row the table holds, which is what a keyset
  data source needs to resume from — `skip` cannot express "resume after this
  row", and only the consumer knows which of the row's fields make up its sort
  key. Prefetched pages carry the same anchor, so they stay in step.

- ada5115: **Breaking:** the application navigation sidebar is now permanent. `AppNavigation`
  always renders as a pinned `<aside>`, so the pin/unpin toggle, the close button
  and the floating launcher rail are gone, along with the `defaultIsPinned` prop
  and the `navigation.pinned` global preference (its Settings → Navigation section
  included).

  Primary navigation is the one control that must never be more than a click away,
  and unpinning could leave a route with no visible way back — the launcher was a
  second affordance existing only to undo the first. Collapsing still works and is
  the supported way to reclaim horizontal space: the panel narrows to an icon rail
  instead of disappearing.

  Removed from the public surface: `GlobalNavigationPinnedPreference`,
  `NAVIGATION_PINNED_PREFERENCE_OPTIONS`, `useGetGlobalNavigationPinnedPreference`,
  and the `pinned` field of `GlobalNavigationPreferences`. A stored settings cookie
  that still carries `navigation.pinned` is not an error — the field is ignored on
  read, so existing users keep their collapsed/size preferences and simply get the
  docked sidebar.

  `SidePanel`'s own `isPinned` prop is untouched; the Table settings drawer still
  pins and unpins as before.

- b58fb6b: Add `RootComponent` — the whole root route of a consuming app in one component.
  It reads the root loader's data, composes `AppProviders` and renders `AppShell`,
  so an app supplies only what genuinely depends on the app: `appId`,
  `defaultTheme`, `getNavigationItems`, `isAuthEnabled` and an optional
  `logoutRoute`. Same reasoning as `hydrateApp` and `createHandleRequest` one layer
  down — the root was the last seam every app had to reproduce correctly before
  the shell would work at all.

  **Breaking:** the navigation subtree no longer drills consumer configuration
  through components that never read it. `AppShell` and `AppNavigation` lose
  `getNavigationItems` and `sessionActions`, and the `NavigationSessionActions`
  render-prop type is gone. Both values now travel through the new
  `AppConfigContext` (`@lcabrera/ui/contexts/AppConfigContext`), which also carries
  `isAuthEnabled` and `logoutRoute`.

  Migrating a hand-composed root — either adopt `RootComponent`, or wrap the shell:

  ```tsx
  <AppConfigProvider
    getNavigationItems={getNavigationItems}
    isAuthEnabled
    logoutRoute='/logout'
  >
    <AppProviders appId={APP_ID}>
      <AppShell />
    </AppProviders>
  </AppConfigProvider>
  ```

  The session control now ships with the package. An app that passes
  `isAuthEnabled` gets a logout control in the navigation footer, POSTing a
  `<Form>` to `logoutRoute` (default `/logout`) — it no longer has to write one and
  pass it in. It also picks up the navigation's density preference, which the
  hand-written controls did not.

  `AppConfigContext` carries a plain value rather than a store: none of it changes
  for the lifetime of the app, so there is nothing to subscribe to. See ADR-053.

- f82008a: **Breaking:** the Table renders **square corners by default**. The
  `borderRadius.lg` it always applied to its outer card is now opt-in behind a new
  `isRounded` meta flag, so a table drops into a surrounding card, panel or split
  pane without a rounded edge floating inside a square one — the case that
  previously had no answer short of overriding the package's styles.

  Consumers that want the previous look pass the flag through `metaState`:

  ```tsx
  // before — always rounded
  <TableLayout columnsState={columnsState} metaState={{ persistenceKey: 'orders' }} />

  // after — opt in to keep the rounded card
  <TableLayout
    columnsState={columnsState}
    metaState={{ isRounded: true, persistenceKey: 'orders' }}
  />
  ```

  `isRounded` joins `isBordered` and `isStriped` as a presentation flag on
  `TableMetaState`, readable anywhere in the tree via the new
  `useGetTableIsRounded` selector (`@lcabrera/ui/components/Table/contexts/TableConfig/meta/selectors`).
  It is not persisted to the cookie: it is a consumer-chosen layout decision, not
  a user preference the table lets you toggle at runtime.

### Patch Changes

- Updated dependencies [fbf9d05]
  - @lcabrera/api@0.2.0

## 0.1.1

### Patch Changes

- 287eb48: Add and update package READMEs.

  npm renders `README.md` as the package page, and `@lcabrera/api`,
  `@lcabrera/server` and `@lcabrera/ui` had none — all three pages were empty. Each
  now covers what the package is, how to install it, every subpath export, and
  worked examples.

  `@lcabrera/ui`'s leads with the constraint a consumer hits first: it ships
  TypeScript source rather than a compiled bundle, so the bundler must compile it
  and run StyleX over it.

  `@lcabrera/utils`'s install step told readers to use `workspace:*`, which only
  resolves inside this repo; its export table had also drifted four entries behind
  the `exports` map.

  A README only reaches npm with a release, so this is a patch across all four.

- Updated dependencies [287eb48]
  - @lcabrera/utils@0.1.1
  - @lcabrera/api@0.1.1

## 0.1.0

### Minor Changes

- First public release.

  `@lcabrera/ui` ships React 19 components — Table, Form, Modal, Tooltip and the
  rest — styled with StyleX and built for React Router 7 loaders and actions.
  `@lcabrera/api` is the browser-safe fetch layer, `@lcabrera/server` the Node-only
  Postgres and crypto helpers, and `@lcabrera/utils` the pure helpers underneath
  both.

  These target one stack deliberately: React 19, React Router 7, StyleX, the React
  Compiler, and `pg` on the server. They are not framework-agnostic and do not try
  to be.

  `api`, `server` and `utils` are published as compiled `dist` with type
  declarations. `ui` ships TypeScript source on purpose — StyleX derives every
  custom-property name from the source path, so a consumer's own StyleX plugin has
  to compile it.

### Patch Changes

- Updated dependencies
  - @lcabrera/utils@0.1.0
  - @lcabrera/api@0.1.0
