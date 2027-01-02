# Table Component Architecture

Feature-rich data table with virtualized rendering, column pinning, sorting,
filtering, infinite scroll, settings drawers, and cookie-based persistence.

## Entry Points

| Component     | Use Case                                                                         |
| ------------- | -------------------------------------------------------------------------------- |
| `TableLayout` | Route-level: receives `dataPromise`, sets up providers, Suspense and persistence |
| `Table`       | Receives `columns` and one `response`: a value or a promise of one               |

`Table` has one data input, `response`, which is a value or a promise of one.
Given a promise, `Table` suspends on it through `TableDataResolver`. Its fallback is itself as a loading grid over placeholder rows. A loading grid is never sorted or filtered, so the user's sort and filters never apply to the placeholders. It then renders itself
again with the resolved value. An array given with no `dataSelector` is the rows
themselves; any other response is read through its selectors.

`TableGrid` reads the response once per render and subscribes to nothing.
With no route-level persistence above it (no `TableLayout`), it renders
`TableGridLocalRows`, which subscribes to the columns store's sorting and
filters and runs `useTableDataState` to sort and filter the rows in memory.
Under `TableLayout`, where a loader applies the sort, it renders
`TableGridContent` directly. A sort or filter write then does not re-render the
data subtree there.

`Table` renders itself inside its own `TableConfigProvider`, `TableFocusProvider`
and `FiltersDataProvider` when it is given rows to hold outside a `TableLayout`, or when no
`TableConfigContext` is above it. It adds `GlobalSettingsProvider` and
`NotificationProvider` when those are missing. A `Table` under `TableLayout`
reads the layout's stack, as before.

`Table` itself only decides which tree to render. Two private delegates in
their own bundle directories render the trees, with no `index.ts` (ADR-007):
`TableOwnStack/` mounts the providers, and `TableGrid/` renders the data
provider and `TableContent`. The Suspense branch stays in `Table`. Neither
delegate is exported.

`TableOwnStackContext` stops the recursion. The outer render sets it to `true`
for the one `Table` it renders inside the new stack, and that `Table` sets it
back to `false` for everything below it, so a grid rendered inside a cell
decides again. `TableLayout` sets it to `true` around its own `Table` as well. Without that, a layout read with no `dataSelector` would look like a plain-array table and mount a second stack, which would drop the layout's state and persistence.

The new stack also sets `TablePersistenceContext` to `undefined`. Without that,
a rows-backed grid inside a `TableLayout` would submit its in-memory sort to the
enclosing route's cookie.

`columns` is required; the table infers nothing. It hands the provider only
`columns`, never an empty sorting or filter state. The provider resyncs
`columnsState` on every new identity, and with no loader behind it, that resync
would clear whatever the user had sorted, filtered, pinned or sized whenever the
parent re-rendered
([ADR-142](../../../../../docs/decisions/ADR-142-a-table-given-rows-keeps-its-state-in-memory-and-the-route-level-layout-supplies-persistence.md)).

`initialSorting` therefore does not travel in `columnsState`. The own stack
hands it to the provider's `initialSorting`, which seeds the columns store's
first state only when `columnsState` carries no sorting, limited by the
`sortMode` the stack also passes. No resync reads it, so a later value never
resets the reader's sort, and a cleared sort is an empty one, which leaves the
rows in their given order. While that seed is the sort, the provider also starts
`metaStore` with `isDefaultSortingActive` on, so the reader's first pick
replaces it. The meta resync lays the incoming snapshot over the store, and the
own stack's snapshot does not name the flag, so a re-render never turns it back
on. A `Table` that reads a stack above it never reads the prop; that stack's
sort governs.

## Static layout

`layout` and `features` are resolved once, by `resolveTablePresentation`, and
provided by `TableGridContent` as `TablePresentationContext`, a value context
next to `TableDensityContext`. Every component that renders differently reads
it there, so neither prop is drilled and neither is written to a store.

- `TableGridContent` renders `TableStaticContent` instead of `TableContent`. Its
  wrapper sets no `height: 100%` and is no size container, so the table is as
  tall as its rows.
  `TableStaticBody` renders every row through `TableBodyRows`, with no
  virtualizer.
- `TableBase` renders `role="table"`, sets `aria-rowcount` only while rows are left to load and never for a table of lines, and spreads no
  grid focus handlers. `TableBodyCell` sets no role, no `tabIndex` and no focus
  handler, so the document's own tab order reaches a link in a cell. The focus
  provider stays mounted, because the shared group-fold actions read its store.
- Rows, cells and header cells take back their table `display` (`table-row`,
  `table-cell`), so their implicit roles hold. A row's density height is a
  minimum there, as a table row's `height` always is, so a taller cell grows its
  row: the static layout's row height is always `auto`.
- `useTableGroupTree` returns `toStaticGroupTree` in the static layout: every row
  as given and no row metadata. A tree of group rows therefore renders flat,
  with no `aria-level`, no disclosure and nothing that folds.
- A column's `width` is unset unless it is declared or resized, so a static
  column sizes to its content; `'fill'` is `100%`, which in an auto table layout
  takes what the other columns leave. A stored size from the resize handle wins
  over both, in the header and the body alike. A pinned column is the exception: it
  is fixed at its stored size or its start width, the numbers
  `getPinnedColumnOffsets` computes the sticky offsets from, so the offsets
  match the widths the browser renders.
- A static column with a stored width is fixed at it. The first pull or key press
  stores the drawn width of every column (`useColumnWidthsMeasure`), so the browser has
  no room to share again. `useHasHeldColumns` then tells `TableBase`, which sets
  `tableFillerVars.display`, and an empty `::after` cell of every `TableRow` takes the
  room that is left. `useResetColumnSizing` measures a first width in a layout effect,
  after a draw without stored widths. The last handle stands inside the table, or before
  the settings button in the corner (`resolveHandlePlace`)
  ([ADR-223](../../../../../docs/decisions/ADR-223-a-resize-in-a-static-table-holds-every-column-at-its-drawn-width.md)).
- A header with a sort sign needs room for it, so `withSortSignRoom` raises the
  column's minimum where the table is drawn, in both layouts. A static column takes
  its width from its cells, so `resolveCellSignRoomStyles` gives them the same room as
  padding on the side away from their content. Read a pinned
  column's offset through `useGetPinnedColumnInfo` or
  `useGetPinnedColumnOffsets`: the store's own offsets do not have the room
  ([ADR-210](../../../../../docs/decisions/ADR-210-the-sort-sign-adds-its-width-to-a-column-s-minimum.md)).
- A header cell renders the same row in both layouts: the label, truncated
  with an ellipsis, a sort sign when it has one, then its controls. A static `<th>` stays a table cell, so
  the row is an inner flex box, and the static label is kept out of the
  column's width: its cells size the column, down to the virtual layout's
  minimum width. A column that sets `shouldFitLabel` leaves its label in, so
  the column is at least as wide as the label.
- The lines a row draws sit on its cells in the static layout: a border on an
  element with `display: table-row` is not painted while the table keeps
  `border-collapse: separate`, which sticky cells need. `TableRow` sets
  `tableLineVars.rowLineWidth` and the static body, header and band cells read
  it. The last body row sets it to zero, because the footer or the frame closes
  the table there. The rule above a grand total takes the same route through
  `rowRuleWidth`. The virtual layout keeps both borders on the row.
- A header cell stays `position: sticky` in the static layout, so a pinned
  column's header pins with its body cells. A header band spans its columns
  with `colSpan` and is sized by the table, not by summed widths.
- `TableStaticFrame` draws the wrapper as a row: the frame, with the heading, the
  scroll box and the page end in it, and beside it a pinned settings panel. The
  frame has the border and is what the cards are measured by, so a pinned panel can
  turn a table into cards. With `shouldFillHeight` both have the height of the
  parent, as in the virtual layout. Without it the frame is as tall as its rows.
- In both layouts a settings panel is pinned only where the table has room for it.
  `useMeasurePinnedPanelRoom`, in `TableDrawersSection`, measures the wrapper, whose
  width a pin does not change, and puts `pinnedPanelRoom` in the meta store. Read a
  pin through the `useGetTableIs…SettingsPinned` selectors or `isPanelPinned`, never
  from the saved flag alone. Until the first measurement `unmeasuredPanelStyles` lets
  a panel that does not fit wrap away from the rows
  ([ADR-221](../../../../../docs/decisions/ADR-221-pin-a-settings-panel-only-in-a-table-with-room-for-its-rows.md)).
- `shouldFillHeight` is read by the static layout only. `TableStaticContent`
  then gives its frame the parent's height and makes the box around the table
  the scroll container on both axes, so the sticky header sticks to it. That box
  becomes a named `region` with `tabIndex={0}`, through `getScrollRegionProps`,
  and its `scroll-padding-top` is the header height `useTableHeaderHeight`
  measures, so a focused cell clears the header. The footer stays in the flow
  and scrolls with the rows. The focus ring sits on the frame, because the
  header would cover a ring on the scroll container. Without the option none of
  this renders
  ([ADR-160](../../../../../docs/decisions/ADR-160-a-static-table-may-fill-its-parent-and-scroll-under-its-header.md)).
- `TablePageEnd` pages a static table that has an `onLoadMore`, and is not mounted
  without one. Its observer's root is the scroll area with `shouldFillHeight`, where
  the sentinel stands inside it, and otherwise nothing, with the sentinel after it.
  It pauses while `isLoading` is set, because the rows in the store are then those of
  the old query, and after an error until the reader retries. `TableLayout` drops its
  full height for a static table that does not fill its parent
  ([ADR-208](../../../../../docs/decisions/ADR-208-page-a-static-table-by-whatever-scrolls-around-it.md)).
- With `shouldFillHeight`, `TableStaticContent` calls `useTableScrollRestoration`, as
  `useTableContentRuntime` does for the virtual layout. It returns the scroll area to
  its position on back and forward, and calls `useScrollResetAfterLoad` with the
  `startAtTop` that ends a restore. The virtual layout also passes the restored
  position down to `useRestorableVirtualization`, so its rows are drawn in the same commit
  ([ADR-215](../../../../../docs/decisions/ADR-215-a-table-keeps-the-positions-of-its-own-box-in-memory-by-router.md)).
- `compactLayout='cards'` resolves into `TablePresentationContext`, always
  `'none'` in the virtual layout, and `useHasTableCards` reads it. The rows are
  in the document once: `TableStaticContent` makes its scroll box the size
  container `table-cards`, and every part of the table carries a second set of
  styles under the one condition `tableCards.narrow`. The condition is in `em`,
  which a container query reads from the container's own font size, so
  `compactBelow` is only that font size (`cardsBelow`) and the table and the sort
  control set theirs back to `1rem`. A row becomes a wrapping
  flex box, `resolveTableCards` gives each column its slot in it, and
  `resolveCellCardStyles` turns the slot into styles. Changing `display` removes
  the implicit table roles, so the row groups, rows and cells state theirs.
  `TableBodyCardContent` renders a field's label as text that has
  `display: none` in the wide layout, where the column header names the cell.
  `resolveContentCard` moves a cell with nothing to show to the `hidden` slot,
  after its content is resolved and never while the rows load.
  `TableCardsSort` is mounted only with the `columnMenu` feature, because that
  is what lets a reader sort the wide table and a card offers no more than the
  table does. It is hidden in the wide layout
  ([ADR-199](../../../../../docs/decisions/ADR-199-show-static-rows-as-cards-with-one-dom-and-a-container-query.md)).
- `cardFields` travels through `TableCardFieldsContext`, and `useTableCardFields`
  answers nothing for a table with a `renderLines` column.
  `toCardColumns` turns the fields into columns with a `compact`, so
  `resolveTableCards` and `findCardLeadColumn` stay the one place that gives slots
  and the lead. A field with content of its own becomes a card-only column with the
  key `card:<index>:<name>`: `withCardOnlyColumns` puts its cell after the cell of
  the field before it, `display: none` hides it in the wide layout, and the header,
  the group rows and the total rows never see it. `resolveCardFieldOrder` gives the
  flex `order`, and without `cardFields` no cell has one
  ([ADR-213](../../../../../docs/decisions/ADR-213-an-app-lists-the-fields-of-a-card-beside-the-columns.md)).
- `viewMode` decides that same font size. `cardsAlways` makes the condition true
  at every width or only under 30rem, so the three views share one DOM. `useTableView` is the
  one place that says which view shows: the reader's saved choice under
  `viewSwitchKey`, or `viewMode`. The choice is in the global settings
  (`tableDisplay.views`)
  ([ADR-207](../../../../../docs/decisions/ADR-207-a-reader-s-table-view-is-a-global-setting-named-by-the-app.md),
  [ADR-214](../../../../../docs/decisions/ADR-214-a-table-s-choices-live-in-its-settings-with-a-menu-on-request.md)).
- A table has one settings button in the DOM. With a title bar it is in
  `TableTitleActions`. Without one, `TableCornerBar` holds it above the scroll box:
  a bar with no height over the header row, and a normal row beside `TableCardsSort`
  in cards. The bar is a `table-cards` container of its own with the font size of
  the scroll box, so both change at the same width and an open menu stays open.
  Under `phone` it is hidden while its button is hidden and its sort slot is empty.
  `hasTableCorner` also gives the last header cell the room for it.
- `TableActionsPopover` gives its button `popovertarget` and takes the press itself. `dialogLabel` makes the popover itself a `<dialog>`: one with `open` inside it would take Escape from the menu.
  Without it the browser closes the menu on the press, as one outside, and the click
  opens it again. An open menu follows its button on a scroll, and closes when the
  button leaves the window or the focus goes elsewhere. The menu itself takes the focus
  (`tabIndex={-1}`), so a press on a label in it does not count as elsewhere.
- The view, the sort signs and the quick actions are staged in `choicesStore` of the
  settings drawer. `TableChoicesFooter` saves what changed on Accept as one patch
  (`toTableChoicesPatch`). It stands in for `TableSettingsDrawerFooter` only where the
  table offers a choice, because saving needs a router and the settings do not. The
  quick menu draws the same `TableViewOptions` and `TableSortSignsSwitch`, and saves at
  once.
- `resolveTablePresentation` says which quick actions a table can offer
  (`offeredActions`) and which are on (`quickActions`). With none on, the button has no
  menu and opens the settings.
- The frame is the container `table-box`, which `tableCards.phone` reads to hide the
  button under 30rem. `isPhoneWide` asks the same when the button is pressed, to go to
  the full settings at once.
- The reader's choice for the sort signs is `tableDisplay.sortSigns`.
  `TableGridContent` lays it over `features.sortSign`, so every part of the header
  reads one answer, and `sortSignKey` says whether there is a choice to offer.
- What can be done with a row is data: `rowActions` on the `actions` column. `crud`
  is turned into the same list by `toCrudRowActions`, so there is one menu and one
  way to draw an item. A table with `crud` and no `rowActions` keeps its menu for a
  single item. Whether a row has one button is not known where the cell gets its card
  styles, so the cell reads it from its content with `:has([data-row-action])`.
- In the static layout an actions column with `rowActions` grows to fit its button,
  while sticky offsets are computed from declared widths. `useActionsExtraWidth`
  measures the difference, and `toPinnedRightInset` adds it, through a CSS
  variable, to the offset of every other column pinned right. In the virtual layout
  widths are fixed, so the app gives the column a `width` there.
- The browser does not know that a pinned column covers what scrolls under it.
  `TableBase` runs `keepFocusClearOfPinned` when something in the table takes the
  focus, in both layouts: when the control that takes the keyboard focus is under a pinned column,
  it scrolls the rows sideways until it and its focus ring show. It measures the header cells with
  `data-pin-side`, so it follows a resize and does nothing without a pinned column
  or in a card. `scroll-padding` would also scroll the rows for a control inside the
  pinned column.
- What is in the bar is one answer, `resolveQuickFilterBar`, read through
  `useQuickFilterBar` by the bar, the chips and the empty state. `quickFilters` is only
  the app's part of it. The reader's part is `tableDisplay.quickFilters`, a choice like
  the sort signs: drafted in `choicesStore`, and saved on Accept by
  `toQuickFiltersPatch`. `quickFiltersKey` says whether there is a choice to offer.
- `TableQuickFilters` stands between the title bar and the rows in both layouts,
  outside the scroll container, and renders nothing without `quickFilters`. It has
  no filter state of its own beyond what is being typed: `useQuickDraft` reads and writes
  the column's filter in the columns store. The address follows a write a moment
  later, so a reload that was already under way can bring back an earlier value.
  The hook remembers the values it wrote until the rows of the last one are there,
  and keeps the typed text over those. Any other value comes from elsewhere, such as
  the drawer or the Back button, and drops the text for good.
- `getQuickControls` picks the control from the column. The search box and the dates
  share `useQuickDraft`, with the two dates held as one text. A native date box
  reports the years 0002, 0020 and 0202 while someone types 2026, and an empty value
  while a part is missing, so the dates hold such a value back and drop it on leaving.
  Firefox no longer reports the missing part once the box loses the focus, so the
  draft remembers that it is held. No browser sends an event when the last part is
  deleted, because the value was already empty, so a released key checks for that.
  The box is uncontrolled, because Firefox empties all its parts when React writes an
  empty value for a day with one part missing. A changed default does the same there,
  so the default is the day of the applied filter, which a missing part leaves alone.
  A list writes at once and needs no draft.
- What a reader enters before the page hydrates is still in the control, but no event
  told React about it. Each quick control reads itself once with the `useAdoptEarlyInput`
  of `Form` and writes a difference like any other change. A date box therefore writes
  its day only after that day changed, or its first effect would wipe the early one.
- `TableActiveFilters` is the line under that bar, mounted by `TableContent` and
  `TableStaticHeading` only when `activeFilterChips` resolves to a value. Its hooks need the
  chrome providers, so a plain table must not mount it. The filters come from the
  columns store and the required ones from the locked filters of the meta store.
  `useReaderSort` decides whether the sort is the reader's: it is not while
  `isDefaultSortingActive` is set or the sort equals the starting order, which
  `useStartingSorting` takes from the route (`metaState.startingSorting`) or from
  `initialSorting`. On a list with a starting order the chip and the button of
  `TableCardsSort` show a round arrow and bring that order back, also from an
  unsorted list, where the chip says "Not sorted". Without one they keep the `×`.
- A pressed chip gives the focus to the chip that takes its place, else to the search
  box. A grid with neither gives it to its settings button (`focusGridSettings`): the
  grid itself would hand it to a cell, which moves away with its row when the order
  changes.
- All chips are in the document, and `useFittingChips` hides the ones that do not fit
  with `visibility`, so that it can still measure them. The line has a fixed height, so
  neither a chip nor a resize moves the rows.
- The line of a static table stands outside the scroll container, which is the
  container the cards are measured against. `TableStaticHeading` gives it a container of the same
  name and font size (`useCardsLayout`), so the sort chip goes at the width where
  the cards and their `×` come. A new font size alone does not make Chromium ask that
  container again, so its `key` follows the view and `compactBelow`.
- An open settings drawer keeps its draft while a quick filter changes.
  `useAppliedFiltersChange` tells it, and it takes over the filters of the columns
  its draft had not changed (`rebaseColumnFilters`), so Accept does not undo the
  search.
- A form around the table must not take the table's own controls for its fields, so
  `TableSettingsMenu`, `TableCardsSort`, `TableQuickFilters` and `TableDrawersSection` each stand in
  `TableOwnControls`, which stops their change and input events. React sends an
  event through the component tree, so a drawer drawn elsewhere in the page needs
  it too. Cells are not in it.
- A static table with a `renderLines` column draws each row through
  `TableRowLines`: a `<tbody>` per row and a `<tr>` per line, with
  `useHasTableRowLines` as the one switch. `resolveRowLines` decides what each
  `<tr>` holds and gives every cell its `place`: a line, or a cell that spans
  them. The stripe and the line under a row are on the `<tbody>`, so a line's
  `<tr>` is transparent and sets no line width. In a card the `<tbody>` is the
  flex box and its `<tr>` elements have `display: contents`;
  `resolveLineCardOrder` keeps the values of one line together in it. What
  `renderLinesFooter` returns is one more `<tr>`, `TableLinesFooter`, with a key
  of its own; it reaches the rows through `TableLinesFooterContext`, so it is
  drawn with the current render's values. No row has
  an `aria-rowindex` there, the header and the footer included
  ([ADR-202](../../../../../docs/decisions/ADR-202-draw-a-row-with-several-lines-as-its-own-tbody.md)).
- An empty static body renders `TableStaticEmptyState`, whose height comes from
  its content and whose width is the visible part of the scroll container. The virtual `TableEmptyState` measures the scroll container
  instead, which an auto-height container would feed back into.

`features` also governs the virtual layout. Each gate sits in the component it
hides: `toolbar` gates `TableTitle`, `settings` gates the button in
`TableSettingsMenu`, every tab but "Display", and the column menu's manage action, `columnMenu` gates `TableHeaderActionsMenu` and the sort button and neutral sign of `TableHeaderLabel`, `sortSign` gates every sign in a header with its number and its room, and
`resize` gates `ResizeHandle`. `details` gates the "Details" tab. `Table` passes `hasTableChrome` to `TableOwnStack`:
with every switch but `sortSign` and `details` off and neither `quickFilters` nor `activeFilterChips`, the own stack mounts no `FiltersDataProvider`,
`GlobalSettingsProvider` or `NotificationProvider`, because only the menus,
drawers and resize write paths read them.

A `Table` has one title, `title`: the title bar shows it when the toolbar is
on, as a heading at `titleLevel` (2 unless set, resolved into
`TablePresentationContext`), and `TableBase` names the `<table>` with it in both layouts. `footer` renders
inside `TableBase` in both layouts, as `TableFooter`'s single `<tfoot>` row
spanning every rendered column. The footer row takes the `aria-rowindex` after the last body row, and the
virtual grid's `aria-rowcount` counts it. The `<table>` props and `customStylex` a `Table` is given are split off by
`splitTableProps`, whose list of the `Table`'s own keys is checked against
`TableProps` by type, and reach `TableBase` in both layouts. In the virtual layout,
`composeTableGridFocusProps` runs a consumer's `onFocus`, `onBlur` and `onKeyDown`
before the grid's handlers. `role` never passes through, because the layout
decides it. `tabIndex` and `aria-rowcount` do not pass through in the virtual
layout, because the grid owns its roving tab stop and row count; they do in the
static layout. `className` and `style` are replaced by the table's own styles;
`customStylex` is the way to style it.

`sortMode` resolves into `TablePresentationContext` with the rest, defaulting to
`'multiple'`. Every action that writes a sort reads it there rather than from a
store: `useSetColumnSorting` and `useBatchSetColumnSettings` pass it to
`getNewSortingBasedOnColumnKey`, which in `'single'` returns the picked column
alone (a clear drops only its own column in either mode, and a call without a
column clears the whole sort in one write), and the table drawer's
`useSetColumnsSortings` and `useSortByColumnOrder` keep one key of the list they
write. `TableCardsSort` draws one line per sorted column. A pick passes
`replacesColumnKey`, so the line keeps its place, and a new line passes
`shouldKeepDefaultSorting`, so it joins the starting order instead of replacing it.
In `'single'` it draws one line. Every write from there is silent, because the message would cover the first
card on a phone.

The same function holds the rule for a starting order. While
`metaStore.isDefaultSortingActive` is on, a picked column that is not in the sort
replaces the sort instead of joining it. `replacesColumnKey` gives the column the
place of another one, and `shouldKeepDefaultSorting` adds it behind the starting
order, for a control that lists the sorted columns. The loader turns the flag on for
a request with no `sorting` param, and `TableConfigProvider` for an `initialSorting`
it uses. Every action that changes the sort turns it off at once, when the write is
accepted. `isDefaultSortingKept` is true for a settings write that leaves the
starting order as it is, and `buildPersistencePayload` then leaves the `sorting`
entry out
([ADR-177](../../../../../docs/decisions/ADR-177-a-route-default-sort-makes-unsorted-a-state-the-url-must-carry.md)).

"Reset Sorting" and "Reset All Settings" put the starting order in the draft of the
table settings. Accept compares: a sort that equals the starting order takes the
`sorting` param out of the address and turns the flag on again. Cancel only reads the
applied settings back, so it does not go through those two
([ADR-218](../../../../../docs/decisions/ADR-218-the-loader-sends-the-starting-order-so-a-reader-can-go-back-to-it.md)).

`TableLayout` passes the same prop to
`TableConfigProvider`, which keeps only the first key of a seeded or resynced
`columnsState.sorting`, or of an `initialSorting`, in single mode (`limitSortingToSortMode`), so the
drawers, their resets and every write start from at most one key.

`isStriped` and `hasColumnLines` are on by default in both layouts, so they are
props of their own and not members of `features`, whose default depends on the
layout. They travel in `TablePresentationContext` and neither is written to a
store. `useGetTableIsStriped` and `useGetTableHasColumnLines` return the
`metaStore`'s value when it holds one, then the prop, the order density follows.
`TableBodyRows` gives the stripes to each `TableRow`. The column lines subscribe
no cell: `TableBase` sets the line widths on `<table>` as values of
`tableLineVars` (`TableBase/tableLines.stylex.ts`), and every body and header
cell reads its border width from them, the pinned edge included. The cells are
`border-box`, so leaving the lines out changes no column width and no row height
in the virtual layout.

## Component Hierarchy

```mermaid
graph TD
  TL["TableLayout<br/><small>Entry · providers · Suspense</small>"]
  TCP["TableConfigProvider<br/><small>columnsStore + expansionStore + groupingStore + metaStore</small>"]
  TFP["TableFocusProvider<br/><small>focusStore · roving focus</small>"]
  FDP["FiltersDataProvider<br/><small>filtersDataStore</small>"]
  TSB["TableSuspenseBoundary<br/><small>Suspense + TableSkeleton</small>"]
  TDR["TableDataResolver<br/><small>use(dataPromise)</small>"]
  T["Table<br/><small>dataSelector → TableDataProvider</small>"]
  TDP["TableDataProvider<br/><small>dataStore</small>"]
  TC["TableContent<br/><small>Layout · scroll · infinite scroll</small>"]
  TWC["TableWrapperContext<br/><small>wrapperRef</small>"]
  TTitle["TableTitle"]
  TBase["TableBase<br/><small>density · borders · stripes</small>"]
  TH["TableHeader<br/><small>pinned partition + pinned offsets</small>"]
  TBody["TableBody<br/><small>virtualized rows</small>"]
  TDS["TableDrawersSection"]

  TL --> TCP --> TFP --> FDP --> TSB
  TSB -->|pending| SK["TableSkeleton"]
  TSB -->|resolved| TDR --> T --> TDP --> TC --> TWC
  TWC --> TTitle
  TWC --> TBase
  TBase --> TH --> THC["TableHeaderCell[]"]
  TBase --> TBody --> TR["TableRow[] → TableBodyCell[]"]
  TWC --> TDS

  TDS -->|table settings| TSD["TableSettingsDrawer"]
  TDS -->|column settings| CSD["ColumnSettingsDrawer"]

  style TSB stroke-dasharray: 5 5
```

## File Structure Overview

```
Table/
├── Table.component.tsx            → Inner entry: data → TableDataProvider → TableContent
├── Table.test.tsx                 → Unit tests for response mapping and wrapper behavior
├── Table.types.ts                 → 25+ exported types (columns, state, props)
├── Table.constants.ts             → Defaults (row height, page size, thresholds)
├── Table.stylex.ts                → Flex wrapper styles
├── index.ts                       → Public barrel: Table, types
│
├── TableLayout/                   → Route-level entry with provider stack
├── TableContent/                  → Layout: title + scroll area + drawers
├── TableBase/                     → <table> with density/border/stripe styles
├── TableHeader/                   → <thead> → TableRow → TableHeaderCell[]
├── TableHeaderCell/               → Interactive <th>: sort, pin, resize, settings
├── TableBody/                     → Virtualised <tbody>: row windowing
├── TableBodyCell/                 → Auto-formatted <td> with type detection
├── TableRow/                      → Styled <tr> with stripe/header variants
├── SpacerRow/                     → Vertical virtual-scroll spacer <tr>
├── SpacerCell/                    → Horizontal virtual-scroll spacer <td>/<th>
├── TableTitle/                    → Title bar with icon + actions slot
├── TableQuickFilters/             → Controls above the rows, each writing one column's filter
├── TableCheckDisplay/             → Boolean checkbox display
├── TableSkeleton/                 → Loading placeholder (reuses Table)
├── TableSuspenseBoundary/         → Suspense wrapper + skeleton fallback
├── TableDataResolver/             → use(dataPromise) → children(response)
├── TableDrawersSection/           → Conditional drawer rendering
│
├── contexts/                      → Context providers (config, focus, data, filters, wrapper)
├── ColumnSettingsDrawer/          → Per-column settings panel
├── TableSettingsDrawer/           → Table-wide settings panel (filters, sort, columns)
├── filters/                       → Filter input components (boolean, text, number, date, select)
├── hooks/                         → useColumnResize, useColumnDragSession, useInfiniteScroll, useScrollResetAfterLoad, useTableScrollRestoration
├── utils/                         → Column processing + persistence utilities
└── docs/                          → Supplementary architecture docs
```

## State Management

Context providers over external stores, one graph per provider:

```mermaid
graph LR
  subgraph "TableConfigProvider"
    CS["columnsStore<br/><small>columns, filters, sorting,<br/>pinning, sizing, visibility</small>"]
    GS["groupingStore<br/><small>applied group keys, aggregates,<br/>mode, totals placement</small>"]
    ES["expansionStore<br/><small>toggled group paths + default fold</small>"]
    MS["metaStore<br/><small>capability + chrome:<br/>density, title, drawer toggles</small>"]
  end

  subgraph "TableFocusProvider"
    FoS["focusStore<br/><small>roving tab stop:<br/>row key + column key</small>"]
  end

  subgraph "FiltersDataProvider"
    FS["filtersDataStore<br/><small>per-column options + fetch error</small>"]
  end

  subgraph "TableDataProvider"
    DS["dataStore<br/><small>rows, loading, pagination, error</small>"]
  end

  subgraph "TableWrapperContext"
    WR["wrapperRef"]
  end
```

All stores use `useSyncExternalStore` for granular subscriptions.
See [contexts/ARCHITECTURE.md](contexts/ARCHITECTURE.md) for details.

**Grouping is split across two of them, and the split is the loader boundary.**
`groupingStore` holds the applied keys, aggregates, mode and totals placement — the _configuration_,
which is URL state and travels through the loader
([ADR-061](../../../../../docs/decisions/ADR-061-grouping-config-in-url-expansion-in-store.md)).
`expansionStore` holds which paths are folded, which is _client_ state and does
not: `TableGroupingState` is also the URL codec's and the loader's type, and a
`Set` does not survive that boundary (ADR-009).
It stores the groups folded the **other way from `defaultFold`**, so a
newly-arrived group follows the reader's default with no path enumerated and a
refetch cannot silently fold rows
([ADR-067](../../../../../docs/decisions/ADR-067-expansion-is-the-collapsed-set-and-a-group-row-is-a-tree-node.md),
[ADR-103](../../../../../docs/decisions/ADR-103-the-expansion-set-holds-the-exceptions-to-a-default-fold.md)).
Under the shipped `expanded` default that is the collapsed set, which is what it
was when it could only mean one thing. `defaultFold` is the one part of
expansion that does cross the loader boundary — it is a Global Settings answer,
read off the settings cookie.

Density is resolved in one place, `resolveTableDensity`, from four sources in
order: the `metaStore`'s `density`/`headerDensity`/`titleDensity`, then the
`Table`'s own props of the same names, then the Global Settings default
(`tableDisplay.density`/`headerDensity`/`titleDensity`), then `compact` for the
rows and the resolved row level for the header and the title bar
([ADR-148](../../../../../docs/decisions/ADR-148-table-density-falls-back-from-the-table-to-its-prop-to-the-global-default.md)).
The global default enters where the props do: `TableGridContent` provides
`prop ?? global` for each level through `TableDensityContext`, read by
`useGlobalTableDisplay`, which reads no default when no
`GlobalSettingsProvider` is mounted. Neither is written to the store, so they
reach the rows on the first render, on the server as on the client, and a level
the settings drawer commits on Accept, which it also writes to the UI-flags
cookie, still wins over them. The resolved level gives the default row height,
which `TableBody`'s virtualizer, `TableRow` and the focus and fold handlers all
read; a `rowHeight` set in the meta state wins over it for the body, and for the
header unless a header level is named. `TableBase` reads each level's step from `TABLE_DENSITY_SCALE`, the one table of
row heights and token names, and sets the body font, the header font, the header
band's font and the inline padding on `<table>`, as values of `tableDensityVars`
(`TableBase/tableDensity.stylex.ts`), whose defaults are the compact level; every
cell reads its padding and font from those variables. An element beside the
`<table>` does not inherit them, so `TableCardsSort` takes its inline padding
from the same scale. The title bar has no row
height: `TableTitle` maps its level to a `Title` `size` through
`TABLE_TITLE_DENSITY_SIZE`, whose block padding per size keeps the bar close to
the row height of the same level. A `Title` with no `size` keeps a roomier padding
that no density level reaches
([ADR-146](../../../../../docs/decisions/ADR-146-build-application-ui-from-the-component-library.md) (a)).

## Data Flow

```mermaid
graph TD
  subgraph "Input"
    Promise["dataPromise"] --> Suspense
    Columns["columns[]"] --> TCP["TableConfigProvider"]
    Config["density, title, ..."] --> TCP
  end

  subgraph "Resolution"
    Suspense["Suspense"] -->|"use()"| Response["response"]
    Response -->|"dataSelector()"| Data["TData[]"]
  end

  subgraph "Stores"
    TCP --> CS["columnsStore"]
    TCP --> MS["metaStore"]
    Data --> DS["dataStore"]
    Columns --> FS["filtersDataStore"]
  end

  subgraph "Rendering"
    CS -->|"effectiveColumns"| TH["TableHeader"]
    CS -->|"effectiveColumns"| TB["TableBody"]
    DS -->|"data[]"| TB
    MS -->|"density, borders"| TBase["TableBase"]
    FS -->|"filter options"| Filters["FilterInputs"]
  end

  subgraph "Interactions"
    TH -->|"sort/pin/resize"| CS
    Filters -->|"filter changes"| CS
    TB -->|"scroll near bottom"| FetchMore["useFetchMoreData"]
    FetchMore -->|"append rows"| DS
    FetchMore -->|"prefetch next page (opt-in)"| FetchMore
  end
```

## Accessibility

In the virtual layout the Table is a **grid**, and its roles are declared rather than inherited: the
`display` overrides that make virtualization work take every structural element
out of the table formatting context, and a browser drops an element's implicit
table role along with its table `display`
([ADR-062](../../../../../docs/decisions/ADR-062-grid-semantics-roving-focus-and-row-identity.md)).

The `<table>` is the exception and keeps `display: table`, so `role='grid'` there
upgrades an implicit role rather than replacing a missing one. `<thead>` and the
empty-state `<tbody>` set no overriding `display` either, so neither declares a
role — where the implicit one survives, none is added.

| Element                  | Carries                                                                                                           |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| `TableBase` `<table>`    | `role='grid'` / `'treegrid'`, `aria-rowcount`, the tab stop of an empty grid                                      |
| `TableBody` `<tbody>`    | `role='rowgroup'` — on the populated branch only                                                                  |
| `TableRow` `<tr>`        | `role='row'`, `aria-rowindex`, and under a tree `aria-level` / `aria-posinset` / `aria-setsize` / `aria-expanded` |
| `TableHeaderCell` `<th>` | `role='columnheader'`, `scope='col'`, `aria-sort`                                                                 |
| `TableBodyCell` `<td>`   | `role='gridcell'`, `tabIndex` 0 on exactly one cell                                                               |
| `SpacerRow` `<tr>`       | `aria-hidden='true'`, and no role at all                                                                          |

The grid's roving stop is on exactly one element at any time — the focused cell while
the grid holds focus and that row is rendered, the first drawn cell otherwise, and the
`<table>` when there are no rows. The header's controls keep their own stops,
ahead of the rows in the page's tab order.
Arrow, `Home`, `End`, `PageUp` and `PageDown` move it; the focus target is held
in the store as a data-derived row key so it survives the row being unmounted by
a scroll. The model is
[contexts/TableFocus/ARCHITECTURE.md](contexts/TableFocus/ARCHITECTURE.md); the
end-to-end behaviour is pinned by `Table.gridFocus.test.tsx`, and the order between
header and body by `Table.headerTabOrder.test.tsx`.

Under grouping the grid upgrades to `role='treegrid'`, every row states its
level, position and set size, `ArrowRight`/`ArrowLeft` expand and collapse a
group row, and everything the grid counts — the virtualization window,
`aria-rowcount`, the row indices, the focus store's `rowIndex` — counts the rows
a collapse leaves standing rather than every loaded row
([ADR-067](../../../../../docs/decisions/ADR-067-expansion-is-the-collapsed-set-and-a-group-row-is-a-tree-node.md)),
pinned by `Table.treeExpansion.test.tsx` and `Table.groupedGridSemantics.test.tsx`.

**A group row is one row of that grid, with cells of its own.** It is not a
banner beside the data: it carries the same `aria-rowindex` sequence, the same
one cell per rendered column, and therefore the same roving tab stop
([ADR-065](../../../../../docs/decisions/ADR-065-grouped-rows-render-a-hierarchy-column.md)).
`Table.groupedGridSemantics.test.tsx` is where the two models meet.

**Asking a row what it is has two different questions in it, and the render path
needs both.** `getTableGroupRowSummary` answers whether a marker is well-formed
enough to render from; `hasTableStructuralMarker` answers whether the row
carries one at all. The first returns `undefined` for a data row and for an
unreadable marker alike, so on its own the grid cannot tell those apart — and it
read the second as the first, handing a group row to the
detail-row path where the actions column asked it for a primary key it was never
going to have. A row that claims to be chrome is now blanked rather than
reclassified, which is what lets the validators stay strict: one member that does
not narrow must still refuse the whole summary, because a group described by some
of its keys is not the group the row holds.

**Nothing on the render path may throw, and sharing a derivation is not sharing a
failure mode.** ADR-062 settled this for row identity: `resolveRowKey` degrades
to the row's index rather than reusing `resolveCrudRowId`, because a throw on the
render path empties the table. The row-actions menu was equally on the render
path and kept the throwing call until #887, so `resolveCrudRowId` no longer
throws at all — it answers `undefined` and the menu renders nothing. The rule generalises past these two: a derivation may be shared by a link
builder and a renderer, and each owns what it does when the derivation fails.

**A per-row field forwarded by name is a field that can be dropped by name.**
`renderTableBodyPinnedGroup` receives one spread object and destructures the
fields it passes on, so a field missing from its signature vanishes without a
type error — excess properties survive a spread. `drillRow` was built per row and
lost exactly this way, which is what made every drill chrome row a data row.
Adding a per-row field means adding it to that signature too, and
`Table.groupedCrud.test.tsx` is what notices when it is not.

## Cell calls

A column's `cell` is a `{ kind, params }` call, plain data that crosses the
loader. `TableBodyRows` validates each painted column's call once per render,
against the renderers merged by `kind` over the built-ins (`badge`, `delta`,
`text`), and `buildTableBodyCellDescriptor` resolves a cell in this order: the
structural group cell, `render`, the call, the `dataType` default. An
unregistered kind, params the renderer's Standard Schema rejects, an
asynchronous or throwing validator, and a loading placeholder row all draw the
default — the call never throws on the render path. A sum, average, minimum or
maximum takes `align` and `cell` from the column it measures
(`resolveMeasureDrawing`), so `renderMeasureCellCall` runs that call on the
measure, with the group row as `row`. A number arrives at the renderer as a
number, because the database sends a sum as text. Where the call returns
`undefined`, and for a count or a boolean aggregate, `TableGroupAggregate` draws
the plain default. A group key runs its column's call
on the key's value, with the group row as `row`, and `TableGroupKeyCell` draws
what comes back; its tooltip and carried copy take the renderer's `toText`,
else the text the drawing declares, else the column's static option label, else
the group label, and a key bucketed by a period keeps its label
([ADR-180](../../../../../docs/decisions/ADR-180-a-group-key-draws-through-its-columns-cell-renderer.md)).

Renderers and palettes reach the body through `TableCellRenderingProvider`, a
static context that `TableLayout` and `Table` each render and that appends its
layers to its parent's, so a tone resolves nearest-first: `Table`'s
`cellPalette`, `TableLayout`'s, then the loader's `columnsState.cellPalette`, then
the built-in tones, then `neutral`. The decision and its costs are
[ADR-132](../../../../../docs/decisions/ADR-132-a-cells-look-is-a-call-validated-against-a-registered-renderer.md).

## Locale

`useGetTableLocale` answers the table's locale: `metaState.locale`, else the app's
from `useLocale`. `TableBodyRows` reads it once per render and passes it down to each
cell's descriptor, where a column's own `format` locale still wins. A renderer gets it
as `locale` in its arguments. Group aggregates, deltas, shares and the Details tab read
the same hook, and `useTableDataState` hands it to `deriveLocalRows`, so a text
column is ordered in the language it is shown in.

`expandAxisAggregateColumns` runs outside React and has no locale. It leaves the date of
a date axis on the column as `axisDate`, with the axis column's `format.date` as
`axisDateFormat`, and `withLocalizedLabel` writes the header when the column is read. So the
header reads like a cell of the axis column, in the same zone, preset and locale
([ADR-156](../../../../../docs/decisions/ADR-156-one-locale-for-the-app-taken-from-its-language.md)).

## Grouped rows

### Grouping requires a SQL-backed paginated endpoint

**A `Table` handed an array cannot be grouped, and this is a precondition rather
than an unfinished feature.** Every grouped row the grid renders is produced by
the server: the grouping sets, the `GROUPING()` mask that separates a subtotal
from a real NULL, the aggregates and the guard rails all come from
`@lcabrera/server`'s `group-query-builder`
([ADR-059](../../../../../docs/decisions/ADR-059-aggregation-is-builder-generated.md)).
The grid renders a grouped result; it does not compute one.

A route qualifies by serving a paginated read the grouping request can be sent
to, and declares it with a **capability on the loader meta**
([ADR-063](../../../../../docs/decisions/ADR-063-request-shaping-capabilities-on-the-loader-meta.md)).
Without that declaration the grouping drawer is not offered, so an array-backed
table never presents a control it could not honour.

**Why no client-side path is offered.** Grouping an array in the browser would
have to re-implement the parts that are not the `GROUP BY`: `rollup` and `cube`
set expansion, subtotal disambiguation, the aggregate legality rules that come
from the pg catalogue rather than from a column's TypeScript type
([ADR-058](../../../../../docs/decisions/ADR-058-grouping-legality-by-analytical-role.md),
and #550 settled that `TableColumnDataType` cannot answer it), and the
cardinality guard rails. That is a second implementation of the same semantics
with no way to hold the two in step — and it would still be wrong for the case
the feature exists for, where the rows being summarised are the ones the client
does **not** have. A consumer who genuinely needs to summarise an in-memory array
should aggregate it before handing it to the `Table`, and render the result as
ordinary rows.

### Which guard rails this side can break by construction

`@lcabrera/server`'s `group-query-builder.constants.ts` carries a family of guard
rails ([ADR-066](../../../../../docs/decisions/ADR-066-grouping-guard-rails-and-per-query-timeout.md)),
and they do not all stand in the same relation to the UI. Some are a property of
the **request** — a configuration alone decides whether they hold, so a surface
offering past one builds a state the read then refuses. Others are a property of
the **data**, refused on an estimate at read time, and no configuration can
predict them. The table below is that enumeration (#842), and the second group is
named rather than left out: "not enforced here" and "not knowable here" are
different facts, and only the first is a gap.

| Rail (server)                                         | Predictable from a configuration?     | What holds it on this side                                                                                                                                                                                                                                                         |
| ----------------------------------------------------- | ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `MAX_GROUP_KEYS` — group-key depth                    | Yes                                   | `MAX_TABLE_GROUP_KEYS` (a pinned duplicate), `areGroupKeysLegal`, `sanitizeGroupingByColumns`, and both add-key surfaces                                                                                                                                                           |
| `MAX_KEYS_BY_GROUPING` — depth per mode               | Yes, and unreached today              | Its lower bound is `cube`'s, and `TABLE_GROUPING_MODES` ships no `cube`. **Nothing gates that**: `groupingContract.test.ts` asserts only that every mode the UI sends is one the builder expands, which a UI-side `cube` would satisfy. Adding one means duplicating this rail too |
| `MAX_COUNT_DISTINCT_AGGREGATES` — per **read**        | Yes                                   | `MAX_TABLE_COUNT_DISTINCT_AGGREGATES` (pinned the same way), through `utils/isWithinCountDistinctBudget.util.ts` and `utils/hasCountDistinctBudgetLeft.util.ts` — #842                                                                                                             |
| A repeated group key                                  | Yes                                   | `areGroupKeysLegal` and the sanitizer, both refusing whole                                                                                                                                                                                                                         |
| A repeated `(columnKey, fn)` → `assertGroupAliases`   | Yes                                   | `areGroupAggregatesLegal` and the sanitizer (#831)                                                                                                                                                                                                                                 |
| A granularity naming a column that is not a key       | Yes                                   | The sanitizer, refusing whole (#786)                                                                                                                                                                                                                                               |
| Group-key and aggregate legality by type              | Only because the verdict is shipped   | The catalogue's per-column answer on the loader meta (ADR-058/063), read through `resolveGroupKeyAvailability` and `resolveOfferableAggregates`. No threshold is duplicated here                                                                                                   |
| `MAX_GROUP_KEY_DISTINCT`, `UNIQUE_ISH_DISTINCT_RATIO` | The verdict, never the number         | Arrive pre-answered as `canGroup: false` plus a refusal reason; this side never evaluates the ratio                                                                                                                                                                                |
| `MAX_IDENTIFIER_LENGTH` — alias length and collision  | In principle, deliberately not        | The alias is derived server-side from the function and the column name, and the way past it is an explicit `alias` the `grouping` param has no slot for (#569). Duplicating a name-building rule is not the trade that duplicating a number is                                     |
| `MAX_GROUP_ROWS_REFUSE` / `MAX_GROUP_ROWS_WARN`       | **No**                                | An estimate over the data, which ADR-066 lets answer `unknown` on an unanalysed table. Rendered as a refusal instead (ADR-068)                                                                                                                                                     |
| The per-query statement timeout                       | **No**                                | Refuses on elapsed cost. Same treatment                                                                                                                                                                                                                                            |
| "A grouped query needs at least one aggregate"        | Not reachable through the read helper | `toGroupAggregates` prepends `count(*)` to every grouped read, so a grouping carrying no measures still asks for one — a property of that helper rather than of this package                                                                                                       |

The first group follows
[ADR-039](../../../../../docs/decisions/ADR-039-duplicate-over-undeclared-edges.md)'s
pattern, without exception: this package is client-safe and cannot import the
Node-only builder, so a rail it must respect is **duplicated** and then pinned to
the server's value by a contract test in a consumer of both packages — the only
place that comparison can be made. Two constants and one assertion each, never a
copy left to drift.

### Layout

While grouping is applied, five derivations reshape the column list, in an
order that matters. `withAggregateColumns` runs first and replaces each
**measured** column with one column per aggregate applied to it —
the primary key included, since a row id is resolved from the declared columns
and never from the painted list. A column axis uses that same path: the emitted
`alias` is `TableColumn.key` and `axis.value` is the header (SQL NULL is an
empty header); an empty axis emits no measure columns. There is not a second
mapper. The column-view selectors derive the emitted list from the current
group rows, so a loaded response and its painted columns stay in one read
path. `withGroupedColumnScope` then drops every
column the grouping neither keys nor measures, so the grid holds the group keys
and the measures and nothing else
([ADR-096](../../../../../docs/decisions/ADR-096-the-grouping-decides-which-columns-the-grid-shows.md),
[ADR-112](../../../../../docs/decisions/ADR-112-a-grouped-grid-drops-the-row-actions-column.md)).
`withAggregateColumnOrder` then arranges the measures the grouping kept: the
staged aggregate list orders them, each measured column ranked by its first
entry in that list so a column's measures stay contiguous
([ADR-099](../../../../../docs/decisions/ADR-099-the-staged-aggregate-list-orders-the-measure-columns.md)).
`withGroupedColumnWidths` then gives every column the band the build declares, in
place of the widths the consumer declared for the ungrouped field
([ADR-113](../../../../../docs/decisions/ADR-113-a-grouped-grids-column-widths-come-from-the-build.md));
in the static layout a sum starts from a smaller width instead (see below).
`withGroupedColumnLayout` runs last and hoists each group key to the head of the
order and of the left pin, in key order, forcing it visible
([ADR-080](../../../../../docs/decisions/ADR-080-a-group-key-renders-in-its-own-column.md)).
All five are derivations and never state, so none reaches the cookie the column
layout persists through nor the list the drawer offers — which is what makes
ungrouping free, and what means a deselected aggregate needs no pruning: the
next derivation simply does not produce its column.

**Two of those derivations are what the header menu answers for, and it answers
differently.** A group key is force-pinned left and forced visible on every
derivation, so pinning or hiding one writes state the next derivation discards —
both are refused. A measure resolves every layout action back to the column it
measures, which then expands into _all_ of that column's measures: a wider
gesture than the one asked for, not an impossible one, so pinning a measure is
offered and moves its whole band. `resolveColumnLayoutLock` answers which of the
two a column is, `PinAndHideActions` asks it once through
`useTableColumnLayoutLock` and drills the answer to its four delegates, and
`resolveColumnPinningTitle` turns it into the sentence the item carries — the
refusal on a group key, the band on a measure — in a `title`, because a disabled
button fires no pointer events. Hide Column is refused on a group key only —
hiding a measure works, and takes its siblings with it.

**The per-column settings drawer asks the same question through the same
hook.** Its Pinning tab would otherwise offer a group key a side the next
derivation discards, and its Clear Pinning would appear to undo the hoist; it
disables all three on a group key and carries the same `title`. Its write path
is separate from the menu's, so `resolveBatchColumnSettingsUpdate` maps the
pinning half — and only that half — through `toDeclaredColumnKey`, and the draft
the drawer opens with reads its side from the declared key too. Sorting, sizing
and filtering stay keyed by the token, which is the column they act on.

**The aggregate functions are offered only while the grid is grouped, and a
measure offers its source's.** An aggregate applied to a flat read has no group
row to state a value in, so `AggregateActions` renders nothing while
`groupingKeys` is empty — the grouping commands beside it stay, because they are
how a grouping starts. Once grouped, the menu resolves its column through
`toDeclaredColumnKey` before asking, so opening it on `Sum` asks the capability
of `Total Amount`: the applied functions read pressed, and picking another adds
a measure to the band rather than replacing the one the menu is anchored to —
`addTableColumnAggregate` appends. That widening is the same one the pinning
items carry, so it is stated the same way: `resolveMeasureAggregateTitle` gives
the function toggles and `No Aggregate` a `title` whenever the menu is anchored
on a measure, and the clear's sentence says it takes every measure of the band
with it.

**The scope keeps the group keys and the measures, and nothing else.** The
row-actions column used to be the one exception, on the reasoning that its cell is
the grid's own affordance rather than a field of the row. It painted nothing: a
group row is not a row anything can be done to, and a grouped read returns no
detail row to act on — so the column drew an empty strip down every grouped grid.
[ADR-112](../../../../../docs/decisions/ADR-112-a-grouped-grid-drops-the-row-actions-column.md)
removes it, and ADR-087's drill-down route is where a group's own rows are acted
on.

**The settings drawer's Columns tab reads that same derivation, over its own
draft** — `resolveRenderedColumnKeys` runs `getPinnedDerivedColumnsState` and
maps each painted key back through `toDeclaredColumnKey`, so a measure ticks its
source column's row. `Show`, the order the rows are listed in, and the count in
the section header all come from that one answer, and the grid and the tab agree
exactly when the drawer's draft is the applied state. Nothing is removed from
the list: a column the grouping does not name is listed unticked, and ticking it
opens the prompt below. **No row is draggable while grouping is applied** — the
order shown is derived for its whole length, so a drag would write a derivation
into the persisted order.

**Turning a column on while grouped is a request to join the grouping, and the
prompt asks how.** The toggle branches on whether the grouping **names** the
column (`isColumnNamedByGrouping`) rather than on whether it is painted: hiding
a measured column hides its measures with it, so a named column can be unpainted
and ticking it must simply un-hide it. For an unnamed one,
`resolveColumnGroupingChoices` offers what the column supports — as a group key,
or with one of its offerable aggregates — from `resolveGroupKeyAvailability` and
`resolveAddableAggregates`, the same pair the Grouping tab's pickers read, and
returns a `refusal` naming the cause when it can offer nothing. Accepting a
choice writes the grouping draft and takes the column off the drawer's hidden
set; it writes no derived key into `columnVisibility`, which is the write path
the warning below is about.

**Keeping that true takes work at the two edges where a user acts on a measure
column.** Pinning one resolves to the column it measures (`toDeclaredColumnKey`),
so `columnOrder` and `columnPinning` stay declared-only and a whole band travels
together rather than half of it; without that the derived key entered the
declared order, where `syncColumnOrderWithPinning`'s removal filter could not
find it, and the next derivation produced the same column from both entries —
two identical headers with duplicate React keys. And the expansion
**deduplicates**, because these lists are restored from a cookie that outlives
any invariant this code holds today.

**Hiding is mapped the same way, and it has to be**, because the layout is
_persisted_ and the settings drawer builds its rows from the **declared**
columns. A derived key written into `columnVisibility` therefore reaches the
cookie with nothing in the per-column UI able to take it out again: the drawer
lists `Total Amount`, never `Average`, so toggling it writes the declared key
and leaves the derived one hidden. Only the drawer's blanket "Clear Order,
Visibility & Pinning" clears it, along with every other preference. So hiding `Average` hides
`Total Amount`, and the derivation expands that back into both measures — which
is also what makes the drawer's own toggle work, since a key `gridColumns` no
longer holds would otherwise filter nothing while the drawer drew the column as
hidden. The mapping and the expansion are the two halves of one rule; either
alone leaves the two write paths disagreeing about the same column.

The cost is that a band hides whole. Hiding one measure and keeping its
siblings would need the drawer to offer the derived columns as rows of their
own — a real feature, tracked separately, not something to be had by writing an
unreachable key into a cookie.

**A column's locks carry onto its measures, and the guard runs after the
mapping.** Both follow from the same fact: every layout action on a measure
acts on the column it measures. So a measure must not resolve
`isStatic: false` while its source is locked — `withAggregateColumns` copies
`isStatic` and `isResizable` across, which is what stops the header menu
offering Pin/Hide and the header cell drawing a resize handle on a column the
consumer froze. And a permission check must test the **declared** key, because
`staticKeys` is built from the consumer's own column list and can never contain
`total_amount:avg`: a guard placed before `toDeclaredColumnKey` tests a key no
permission set was ever built for, passes, and then writes the source key
anyway. `useSetColumnPinning` cannot get this wrong — `resolveColumnPinningUpdate`
receives the mapped key and guards inside — while `useSetColumnVisibility` orders
the two by hand. The drawer's own `useToggleColumnVisibility` reads `staticKeys`
for the same reason it must: `normalizedColumns` no longer holds a column the
grouping scoped out, so a lock read from there would silently stop answering.

**The drawer decides "grouped" the way the grid does, from the declared keys.**
`ColumnOrderSectionBody` resolves `resolveDeclaredGroupingKeys` once and hands
the result to `hoistRenderedColumns` and `createDraggableItems`, and
`useToggleColumnVisibility` resolves it for its own gate — so an applied
grouping that names no declared column leaves the tab ordered, draggable and
directly toggleable, which is what the grid is doing beside it. Only the
key-cap count in `resolveColumnGroupingChoices` reads the raw applied list,
because a cap is about the grouping that would be written.

**The Filters tab reads the declared columns for the same reason, through
`useGetDeclaredColumn`.** `FilterItem`, `FilterItemHeader`, `FilterInputs`,
`SelectFilterInput` and `useAddFilterSection` all answer a question about the
column the consumer declared, not about the one the grid paints, so a filter on
a column the grouping neither keys nor measures stays listed and removable and
the picker's offer stays honourable — a filter restates the read rather than the
layout, so it applies while the grouping is on.

Sorting is the third edge and it is handled server-side, because a measure sort
is legitimate on the grouped read — `toGroupSort` maps it onto the aggregate's
alias — and meaningless on any ungrouped one. `toDrillRead` drops measure terms
alongside the group-key terms it already dropped; `pruneSortingToColumns` covers
the other direction, when the grouping clears while such a sort is applied.

**A detail row arriving in a grouped grid renders blank, and that is a known
limitation rather than an oversight.** Every row renders over the same
partition (ADR-065), and a grouped grid paints the group keys and the measures
alone (ADR-096) — so such a row has nothing to show: its key cells blank because
the group row above states the value, and the measure columns are fields it does
not carry. Keeping the unmeasured columns would fix it and cost more than it
saves: they can carry no aggregate, so each would draw the em dash on every
group row of every grouped view, to serve rows a grouped read does not return.
ADR-087 opens a group's own rows in a route that applies no grouping — where the
declared columns are all present and the question does not arise.
`Table.aggregateColumns.test.tsx` pins the current behaviour so it stays a
decision on record.

The scope and the measures cannot conflict, because an aggregate naming a group
key is dropped — that column already carries its key's value. The em dash
ADR-065 defined survives only for a measure column whose value the payload did
not carry, which is what `TableGroupAggregate` renders when a group row states
no aggregate for it.

**A grouped grid sizes every column it paints from one band, and the band comes
from the build.** A column's declared `minWidth`/`maxWidth` describe the field it
shows ungrouped, and a measure shows a value that field never held — so
`withGroupedColumnWidths` replaces both, with
`VITE_TABLE_AGGREGATE_MIN_WIDTH`/`VITE_TABLE_AGGREGATE_MAX_WIDTH` and the 200/600
defaults behind them. Deriving the two separately is what broke resizing:
flooring a measure at 200 and then clamping it back under a source `maxWidth` of
180 left `minWidth === maxWidth`, so the splitter rendered, took the pointer and
moved nothing
([ADR-113](../../../../../docs/decisions/ADR-113-a-grouped-grids-column-widths-come-from-the-build.md)).

**In the static layout a sum or count is as narrow as its values and heading.**
`getInitialColumnsState` marks every column `isContentSized` there, and
`resolveMeasureWidths` then starts a measure from the `minWidth` of the column it
measures, else the build's minimum, else the table-wide 60, with
`shouldFitLabel` on. A group column is pinned at a fixed width and does not grow,
so it keeps the band's minimum unless its column gives a number as `width`
([ADR-216](../../../../../docs/decisions/ADR-216-a-measure-is-as-narrow-as-its-content-in-the-static-layout.md)).
In the virtual layout a measure carries no width of its own: there is one place a
grouped column's width is decided, and it is not the declared column.

A measure column's key is the aggregate's token — `total_amount:avg` — which
`DataKey` admits for the same reason it admits `'actions'`: a column identity
that names no field of the row. Its header draws the function alone, with the
source column's name stated once above it by a decorative band row
(`TableHeaderBand`). The band is `aria-hidden`, so the name reaches the
accessibility tree through each measure header's own `aria-label` instead — one
announcement per column rather than a second header row in the sequence
`aria-rowindex` counts through. A card has no band either, so `withMeasureName`
writes the source column's name into the label of each value and into the list
to sort the cards by.

`metaState.measureHeadings: 'column'` drops the function from what is drawn: the
header has no band row, and the header cell, the card label and the list to sort
by show the source column's label. `hasColumnHeadings` decides that for the table
as a whole, from the painted columns, so a second measure of one column brings
both rows back everywhere. It is not on under a column axis. The columns in the
store keep `label` and `headerGroupLabel`, and `resolveHeaderNames` takes the
accessible name and the name in the column's menu from them.

**The store's derived column fields are only valid derived together.**
`normalizedColumns`, `effectiveColumns`, `pinnedColumnPartition` and
`pinnedColumnOffsets` all come out of one `deriveColumnViewState` call, and an
action writing a subset of them writes a state no derivation would have
produced. That was survivable while every derivation added no column: the
consumer's declared list and the painted list held the same keys, so rebuilding
one field from the wrong list happened to agree. `withAggregateColumns` ends
that, because it paints columns the declared list has never heard of.
`useSetColumnSorting` was the one action still writing a subset, and once
measures existed a sort click rebuilt `normalizedColumns` without them while
`pinnedColumnPartition` still asked for them to be rendered — so
`TableHeaderCell` destructured `undefined` (#872). Every column-mutating action
now re-derives the whole view state, and `aggregates`/`groupingKeys` are
**required** arguments so a new derivation site fails to compile rather than
silently deriving from the declared list. That requirement is also what this
site evaded: it reached past `deriveColumnViewState` to the `getNormalizedColumns`
primitive underneath, and so had nothing to fail on.

A group row renders **each key's value in that key's own column** and one measure
per measure column — the only columns it holds, so the dash above is the only one
it can draw. **Depth is read from which key columns are filled**,
not from a pixel offset: a rollup fills a prefix, a cube fills an arbitrary
subset, and neither needs the other's reading. A key column renders **blank** on
its detail rows: the value is stated once, by the group row directly above them,
in the same column.

An ancestor that repeats the row above is carried rather than restated — blank on
screen, still announced — and refills at the top of the rendered window, where
there is no row above to have stated it.

**`path` holds only the keys a row's grouping set grouped by**, so under
`rollup` a subtotal carries one entry fewer than the rows it totals, and **the
grand total carries none at all** — anything deriving ancestry from `path` has
to treat the empty path as the root rather than as a malformed summary.
`resolveGroupTreeNodes` reads it as the **root**: the grand total is a sibling
of the top-level groups, not their parent — making it their ancestor would put
the whole grid inside one collapsible subtree.

**A subtotal with one group directly under it can be left out.** With
`hasSingleRowSubtotals: false`, `useGetTableData` gives the rows without it, in
both layouts, and the fold and focus actions build their tree from the same rows. A grouped read returns whole
(ADR-059), so the loaded rows are enough to count its groups. The data store keeps every row, and
shares read that store. The group then owns no row, so ADR-083 gives it no
fold control, and `resolveGroupTreeNodes` hides a row only under a folded
ancestor that has a row of its own: otherwise a table that starts folded would
hide a group with nothing left to open it.

**`path.length` is not a depth, and the rendering never treats it as one.** It
coincides with depth only while every grouping set is a **prefix** of the key
list, which is true of `flat` and `rollup` and false of `cube`, whose sets are
arbitrary subsets: a row carrying the second key and not the first is the child
of nothing. The tree derivation may rely on the prefix property, because a tree
is what it builds and only the prefix modes produce one. The **cell** rendering
may not, which is why it reads a level from which key column is filled — the one
reading that serves a tree and a lattice alike (ADR-080).

## Persistence

Table state is written to one channel — the cookie — with the URL carrying
filters and sorting. Only `TableLayout` writes it: it builds one cookie
submitter each for table state, column sizing and UI flags with
`useTablePersistence` and provides them as `TablePersistenceContext`. The
persist-action hooks read that context. Without it, a change applies to the
stores and nothing is submitted, which is how a `Table` given rows keeps its
state in memory with or without a router.

- Cookies + URL for SSR/shareable column state (filters, sorting, pinning, sizing, visibility)
- Meta UI state is written by the mutation action itself, not by a subscription effect
- The drawer's **whole** state travels in a `-uiFlags` cookie — open/pinned, the
  selected tab, the expanded filters, and totals placement — so the loader
  SSR-seeds the drawer and there is no hydration layout shift. Chrome-only
  writers omit placement, so `usePersistTableUiFlagsAction` reads it from
  `groupingStore` rather than serializing `undefined` (which `JSON.stringify`
  drops). Nothing is tab-scoped: `contexts/TableConfig/ARCHITECTURE.md`
  carries why one channel and not two, and what that costs
- All persisted keys are optionally scoped by an **`appId`** (`table-state-{appId}-{persistenceKey}`)
  so tables in different apps that share a `persistenceKey` never collide
- Query revalidation is conditional: only effective filter/sort URL changes trigger
  redirect and loader rerun.

`columnWidthsKey` is the exception: `TableOwnStack` seeds the widths from the global
settings store (`initialColumnSizing`) and provides `TableWidthsSaveContext`, and
`useSaveColumnWidths` writes them after a resize, a reset or an accepted settings panel.
They are in the cookie `table-widths` (`utils/tableWidths/`), which `getRootLoaderData`
reads.

```mermaid
graph LR
  ColumnChange["column state change"] --> ColumnAction["usePersistTableStateAction()"]
  ColumnAction --> Context["TablePersistenceContext (from TableLayout)"]
  Context --> Fetcher["useFetcher.submit()"]
  Fetcher --> Route["POST /_action/persist-cookie"]
  Route --> Cookie["Set-Cookie header"]
  Route --> Decision{"search params changed?"}
  Decision -->|Yes| Revalidate["redirect + loader revalidation"]
  Decision -->|No| Stable["204 response, no revalidation"]

  MetaChange["meta UI mutation"] --> MetaAction["usePersistTableUiFlagsAction()"]
  MetaAction --> MetaRoute["POST /_action/persist-cookie"]
  MetaRoute --> MetaFlagsCookie["-uiFlags Set-Cookie (whole drawer state) for SSR seed"]

  Load["Page load"] --> CookieRead["readPersistedStateFromCookie() + readPersistedUiFlagsFromCookie()"]
  CookieRead --> Init["Provider initial state (columns + drawer flags)"]
  Load --> Mount["client mount"]
  Mount --> Hydrate["TableConfigProvider / TableDataProvider hydration effects"]
  Hydrate --> Init
```

**A route can declare its column layout transient.**
`isColumnLayoutTransient` on the loader `meta` takes `columnOrder`,
`columnPinning`, `columnSizing` and `columnVisibility` out of the cookie read
**and** out of the write, so the grid opens at its declared columns in declared
order on every request and stores nothing to open at next time. Filters and
sorting are untouched — they travel in the URL. Like every other route-declared
meta field it is re-asserted unconditionally in `createTableRouteLoader`, beside
`lockedFilters`, because `metaUiFlags` comes out of a client-controlled cookie.

Why both halves rather than one, and what it costs, are
[ADR-094](../../../../../docs/decisions/ADR-094-a-scoped-table-states-its-restriction-and-opens-declared.md).

See [hooks/ARCHITECTURE.md](hooks/ARCHITECTURE.md) and
[utils/ARCHITECTURE.md](utils/ARCHITECTURE.md) for details.

## Detailed Architecture

Leaf folders have no architecture file ([ADR-088](../../../../../docs/decisions/ADR-088-keep-living-architecture-docs-on-systems-not-on-every-folder.md)). The inventory names them.

| Area                 | Details                                                                      |
| -------------------- | ---------------------------------------------------------------------------- |
| Contexts             | [contexts/ARCHITECTURE.md](contexts/ARCHITECTURE.md)                         |
| TableFocus context   | [contexts/TableFocus/ARCHITECTURE.md](contexts/TableFocus/ARCHITECTURE.md)   |
| TableLayout          | [TableLayout/ARCHITECTURE.md](TableLayout/ARCHITECTURE.md)                   |
| TableHeaderCell      | [TableHeaderCell/ARCHITECTURE.md](TableHeaderCell/ARCHITECTURE.md)           |
| TableBody            | [TableBody/ARCHITECTURE.md](TableBody/ARCHITECTURE.md)                       |
| TableBodyRows        | [TableBodyRows/ARCHITECTURE.md](TableBodyRows/ARCHITECTURE.md)               |
| TableRow             | [TableRow/ARCHITECTURE.md](TableRow/ARCHITECTURE.md)                         |
| TableEmptyState      | [TableEmptyState/ARCHITECTURE.md](TableEmptyState/ARCHITECTURE.md)           |
| TableGroupKeyCell    | [TableGroupKeyCell/ARCHITECTURE.md](TableGroupKeyCell/ARCHITECTURE.md)       |
| TableGroupDisclosure | [TableGroupDisclosure/ARCHITECTURE.md](TableGroupDisclosure/ARCHITECTURE.md) |
| Filters              | [filters/ARCHITECTURE.md](filters/ARCHITECTURE.md)                           |
| Hooks                | [hooks/ARCHITECTURE.md](hooks/ARCHITECTURE.md)                               |
| Utils                | [utils/ARCHITECTURE.md](utils/ARCHITECTURE.md)                               |
| Commands             | [commands/ARCHITECTURE.md](commands/ARCHITECTURE.md)                         |
| TableSettingsDrawer  | [TableSettingsDrawer/ARCHITECTURE.md](TableSettingsDrawer/ARCHITECTURE.md)   |
| ColumnSettingsDrawer | [ColumnSettingsDrawer/ARCHITECTURE.md](ColumnSettingsDrawer/ARCHITECTURE.md) |
