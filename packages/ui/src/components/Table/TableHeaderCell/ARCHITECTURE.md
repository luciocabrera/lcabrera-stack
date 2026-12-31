# TableHeaderCell Architecture

Interactive column header cell. The label sorts, a handle resizes, and one
actions-menu trigger holds sorting, pinning, visibility and per-column settings,
so narrow columns still show their label instead of being crowded out by inline
icon buttons.

## File Structure

```text
TableHeaderCell/
├── TableHeaderCell.component.tsx        → <th> rendering TableHeaderLabel + ResizeHandle + TableHeaderActionsMenu
├── TableHeaderCell.types.ts             → TableHeaderCellProps (columnKey, hasSettings)
├── TableHeaderCell.stylex.ts            → Pinned positioning, base cell layout, shimmer
├── TableHeaderCell.test.tsx             → Unit coverage for label/resize/menu wiring
├── index.ts                             → Barrel export
│
├── ResizeHandle/
│   ├── ResizeHandle.component.tsx       → Resize splitter, a `<button>` with the separator role; spreads useColumnResize's handlers, owns no actions
│   ├── ResizeHandle.types.ts            → ResizeHandleProps<TData>
│   ├── ResizeHandle.stylex.ts           → Grab zone, ::before line, hover/focus/active states
│   └── index.ts
│
├── TableHeaderLabel/
│   ├── TableHeaderLabel.component.tsx   → The plain label, or the signed one
│   ├── TableHeaderSignedLabel/          → Label + sort sign, in a button while the column menu is on
│   └── TableHeaderSortButton/           → The button; owns useSetColumnSorting
│
├── TableHeaderActionsMenu/
│   ├── TableHeaderActionsMenu.component.tsx → Popover menu shell: gates sections, renders the separators between them, forwards closeMenu
│   ├── TableHeaderActionsMenu.types.ts      → Props (isSortable, isStatic, hasSettings, pinSide, sortDirection)
│   ├── SortActions/                         → Thin shell composing the sort delegates (forwards columnKey/onClose/sortDirection)
│   │   ├── SortActions.component.tsx
│   │   ├── SortAscendingButton/             → Toggles asc + highlights when applied; owns useSetColumnSorting
│   │   ├── SortDescendingButton/            → Toggles desc + highlights when applied; owns useSetColumnSorting
│   │   └── ClearSortingButton/             → Always shown, disabled until sorted; owns useSetColumnSorting
│   ├── PinAndHideActions/                   → Thin shell composing the pin/hide delegates (forwards columnKey/onClose/pinSide)
│   │   ├── PinAndHideActions.component.tsx
│   │   ├── ColumnPinningButton/             → Rendered once per target: left/right toggle + highlight, clear is disabled until pinned; owns useSetColumnPinning
│   │   └── HideColumnButton/                → Hides the column, below a separator; owns useSetColumnVisibility
│   ├── ManageColumnAction/                  → Manage Column item (single self-connected button); owns the drawer-open meta actions
│   └── index.ts
│
└── utils/
    ├── getPinnedStyle.util.ts           → Returns left/right pinned StyleX
    ├── getShadowStyle.util.ts           → Returns shadow separator StyleX
    ├── resolveAriaSort.util.ts          → Sort state → aria-sort, or nothing on an unsortable column
    └── resolveHeaderNames.util.ts       → What the cell shows, and the names its controls and a screen reader give it
```

## Grid semantics

The `<th>` declares `role='columnheader'` and `scope='col'`. The role is not a
duplicate of a native one: `tableHeaderCellStyles.base()` — applied on every
render — sets `display: flex` on the `<th>` itself, and a browser drops an
element's implicit table role along with its table `display`
([ADR-062](../../../../../../docs/decisions/ADR-062-grid-semantics-roving-focus-and-row-identity.md)).

The cause is this cell's own stylesheet, not `TableRow`'s. The row is flex too,
but that is a second, independent break in the chain — so restoring a table
`display` on the row would leave this attribute exactly as load-bearing as it is
now.

`aria-sort` comes from `resolveAriaSort`, which distinguishes three states and
not two: `ascending`/`descending` for an applied sort, `none` for a sortable but
unsorted column — which is what tells a screen reader the action is available —
and **nothing at all** for a column that cannot be sorted, where `none` would
advertise something that is not there.

The header row is not part of the roving tab stop. `role="grid"` roves over the
body's cells; the header's own controls stay in the page tab order, reachable
where they are. `ResizeHandle` in a grid is the exception and is `tabIndex={-1}`: it
was the grid's only tab stop before this model existed, and one splitter per
column is precisely what a single roving stop replaces. Keyboard access to width
comes from the actions menu instead — the choice ADR-011 recorded when it made
the splitter's focusability a progressive enhancement. A static table has no
roving stop, so there the handle is `tabIndex={0}`.

## Props

| Prop           | Type             | Description                      |
| -------------- | ---------------- | -------------------------------- |
| `columnKey`    | `DataKey<TData>` | Column identifier                |
| `hasSettings`  | `boolean`        | Enables the "Manage Column" item |
| `customStylex` | `StyleXStyles?`  | Override styles                  |

## Context Dependencies

```mermaid
graph LR
  subgraph "Reads (per-column selectors)"
    S1["useGetColumnWidth(key)"] --> THC
    S2["useGetNormalizedColumn(key)"] --> THC
    S3["useGetPinnedColumnInfo(key)"] --> THC
  end

  THC["TableHeaderCell"]

  THC --> Label["TableHeaderLabel"]
  THC --> RH["ResizeHandle"]
  THC --> Menu["TableHeaderActionsMenu"]
```

Every subscription here is **per-column** (a number, one normalized column, one
pinned-offset entry), so a width change to one column re-renders only that
column's cell — not the whole header row. `ResizeHandle` self-connects the same
way, so `TableHeaderCell` drills nothing into it (see below).

## Column Capabilities

`TableHeaderCell` resolves the column's capabilities once through
`resolveColumnCapabilities` (`Table/utils/`) and renders from the result: the
`ResizeHandle` appears when `isResizable` — which defaults to off for an `isStatic`
column, unless the column says otherwise — and `isSortable`/`isStatic` are forwarded to
`TableHeaderActionsMenu` to gate its sections.

Each menu delegate then resolves the same capability for itself and passes it to
`deriveToggleCommandState` as the command's availability. In production that
value never disagrees with the gate above it: `TableHeaderActionsMenu` renders
`SortActions` only for a sortable column and `PinAndHideActions` only for a
movable one, so a command the column does not offer is **un-rendered**, and the
disabled branch is not reached from the header. What the delegate's own
resolution buys is that a button somehow mounted outside that gate disables
itself rather than offering an edit the table would refuse.

## Label

`hasSortSign` decides whether a header shows a sort sign: on every sortable column
while `features.columnMenu` is on, else on a sorted column only, and nowhere with
`features.sortSign` off. The sign is
decorative, because `aria-sort` already says it.

With the menu on, the label is a button that calls the same `useSetColumnSorting`
as the menu. It asks for `asc`, or for `desc` when the column is sorted ascending;
clearing a sort stays in the menu. It passes no `sortMode`, so a press gives the
same sort as the matching entry of the menu. It passes `isSilent`, because the header itself shows the result: no message says
that the table is updated, while the one for a state too large to save still does.
That action needs a
`NotificationProvider`, which a virtual `Table` renders without today, so
`TableHeaderSignedLabel` brings one when there is none.

With two or more sorted columns `TableHeaderSortSign` draws a narrower triangle and
the column's place in the sort in the same room. From 10 on the number stands under
the triangle, because two digits do not fit beside it. The sign is hidden from a
screen reader, so the button gets the place as its description, from the `sortPlace`
translation. Without a button the same text is visually hidden in the header.

The label's width is protected by `withSortSignRoom`, which adds the sign to the
column's minimum, and in a static table by the padding that
`resolveCellSignRoomStyles` gives the column's body cells
([ADR-210](../../../../../../docs/decisions/ADR-210-the-sort-sign-adds-its-width-to-a-column-s-minimum.md)).
The button fills the height of the header cell without changing it. A `th` in the
static layout has no height that a child can fill, so with the menu on it gets
`staticFill`, a height of one pixel that the row overrules, and its content keeps a
minimum height because Firefox shrinks the row without it. The focus ring is drawn
inside the button, where the edge of the cell cannot cut it.

`ResizeHandle` gets that minimum as `minWidth`, so a drag stops where the column
does. In a static table a column without a `minWidth` of its own stops at its heading
before that.

`resolveHandlePlace` says where the handle sits: across the border (`between`),
inside the end of the last column of a static table (`end`), where a handle across
the border would make the table scroll, or clear of the settings button in the
corner (`corner`)
([ADR-221](../../../../../../docs/decisions/ADR-221-a-resize-in-a-static-table-holds-every-column-at-its-drawn-width.md)).
`tableCornerVars.free` moves a `corner` handle to the end of its column as far as the
button stands beside the columns and not over them.

## Actions Menu

A single `MoreVerticalIcon` trigger (`TableActionsPopover`, shared with
`TableRowActionsMenu` — see `components/Table/TableActionsPopover/`)
opens a popover built by `TableHeaderActionsMenu`, replacing the previous
inline pin/sort/settings buttons:

- **Sort** (`SortActions`, when `isSortable`): "Ascending"/"Descending" toggle
  the direction on/off exactly like `ColumnSettingsDrawer/SortingSection`
  (`direction === current ? undefined : direction`) and highlight the applied
  one via the `primary` variant + `aria-pressed`; "Clear Sorting" is always
  shown but `isDisabled` until a direction is applied.
- **Pin** (`PinAndHideActions`, when `!isStatic`): "Pin Left"/"Pin Right"
  toggle via `useSetColumnPinning` directly — no side-selection or conflict
  modal, same silent behavior as `ColumnSettingsDrawer/PinningSection` — and
  highlight the applied side (`primary` variant + `aria-pressed`). "Clear
  Pinning" (`useSetColumnPinning({ columnKey, side: undefined })`) is always
  shown but `isDisabled` until a side is pinned.
- **Hide Column** (`PinAndHideActions`, when `!isStatic`):
  `useSetColumnVisibility({ columnKey, isVisible: false })` — a single-column,
  table-level visibility action (see `contexts/TableConfig/ARCHITECTURE.md`),
  distinct from the settings-drawer's draft-scoped `useToggleColumnVisibility`.
  It is `isDisabled` on a group key, and only there — see the layout lock below.
- **Manage Column** (`ManageColumnAction`, when `hasSettings`): opens the
  per-column `ColumnSettingsDrawer` — identical wiring to the previous
  "Settings for {label}" button (`setTableColumnSelectedKey` +
  `setTableDrawersOpenState({ isColumnSettingsOpen: true,
  isTableSettingsOpen: false })`).

**The layout lock.** While a grouping is applied, two kinds of column cannot
take a layout action. `PinAndHideActions` asks `useTableColumnLayoutLock` once
and passes the answer to its four delegates as `layoutLock`, the way it already
passes `pinSide` — one subscription, so the four cannot disagree. A **group
key** is force-pinned left and forced visible by `withGroupedColumnLayout` on
every derivation, so Pin Left, Pin Right, Clear Pinning **and** Hide Column are
disabled on one. A **measure** resolves every layout action back through
`toDeclaredColumnKey` to the column it measures, which then expands into all of
that column's measures, so the three pinning items are disabled while Hide
Column stays enabled — hiding a measure works, and takes its siblings with it.
The reason rides the item as a `title` from
`TABLE_COLUMN_LAYOUT_LOCK_LABELS`, because a disabled button fires no pointer
events and a tooltip on one never opens. Neither refusal applies to an
ungrouped grid
([ADR-100](../../../../../../docs/decisions/ADR-100-the-header-menu-refuses-the-layout-actions-a-grouped-column-cannot-take.md)).

**Removing one group key** is `RemoveGroupKeyButton`, between "Group by This"
and the whole-table "Clear Grouping". It calls the same
`useToggleTableGroupKey` and is disabled unless the column is an applied key.
"Group by This" still toggles off, so the two are alternate routes to one
action rather than a replacement.

**Stable layout & section dividers.** Every option always renders (the "Clear"
items disable rather than disappear) so the menu never changes height as state
changes. Section boundaries are `TableActionsPopoverSeparator` elements rendered
between the groups — a flex child of `menuActions`, so the container's `gap`
gives the rule equal space on both sides. Whoever knows a boundary exists renders
it: the shell puts one before `PinAndHideActions` and before `ManageColumnAction`
whenever a section precedes them, and `PinAndHideActions` puts one before "Hide
Column", which is not a pinning choice.

This replaced a `border-top` composed onto the first item of each following
section. That form could not be made symmetric — the rule sat on the item's box
edge, leaving 8px above it and nothing below, and adding `paddingTop` to
compensate would have let the ghost-button hover background paint up to the rule.
A `border-bottom` on each section's _last_ item is worse still: its identity
shifts as options toggle. A separate element sidesteps both, and it also let the
`hasSectionAbove` prop that threaded the old conditional through the Pin Left button,
`ManageColumnAction` and the `PinAndHideActions` shell disappear entirely.

The tree is two levels of private delegates (direct file imports, no barrels —
ADR-007). `SortActions` and `PinAndHideActions` are **thin shells** that only
forward props; each individual item ("Ascending", "Pin Left", …) is rendered by
a `*Button` delegate that owns its store-action hook (`useSetColumnSorting` /
`useSetColumnPinning` / `useSetColumnVisibility`) and click handler, keeping
every file short and independently testable. The three pinning items are one
delegate, `ColumnPinningButton`, rendered with a `target` of `left`, `right` or
`clear`: they took the same props and differed only in the command and the side
they write. As three components they also formed a group fallow's
`duplicate-prop-shape` rule reports.
`ManageColumnAction` is already a
single self-connected button, so it stays a leaf without a shell.
`TableHeaderActionsMenu` itself only gates which sections render and forwards
the popover's render-prop `closeMenu` down to each button's `onClose`, so every
item closes the popover after firing its action. The menu renders nothing (no
trigger) when the column has no sortable/pinnable/settings affordance at all.

### Resize

In a static table with `resize` on, the menu also has **Reset Column Widths**
(`WidthActions`, around `ResetColumnWidthsButton`), disabled until a column has a stored width.

**`useColumnResize` is the single owner of resize interaction and store wiring.**
`ResizeHandle` calls it once and spreads what it returns (`onMouseDown`,
`onKeyDown`, `onDoubleClick`, plus the `width`/`bounds` the splitter announces)
onto the host element. The component triggers **no actions of its own** — if you
find yourself reaching for a sizing action inside it, the behaviour belongs in
the hook instead. It is **self-connected**: `TableHeaderCell` passes only
`columnKey`, `columnLabel` and the minimum width, and `ResizeHandle` reads its own bounds
(`useGetNormalizedColumn`) and width (`useGetColumnWidth`) from the store. This
is what keeps the width subscription at the leaf — drilling `currentWidth` down
would force the parent cell to subscribe to width coarsely and re-render the
whole header row on every drag frame.

Internally `useColumnResize` delegates the pointer gesture to the private
`useColumnDragSession` (RAF-throttled drag, document listeners, body cursor) and
keeps the discrete interactions itself. The split is about size, not ownership:
one hook still fronts the whole domain.

The handle is an ARIA **window splitter** (`role="separator"`,
`aria-orientation="vertical"`, `aria-valuenow`/`valuemin`/`valuemax`), not a
button: it adjusts a value rather than invoking a command, and a `<button>` put
one dead tab stop per column in the keyboard path. `resolveKeyboardResizeAction`
owns the key map — arrows step by `COLUMN_RESIZE_KEYBOARD_STEP` (shift for the
coarse step), Home/End jump to the bounds, Enter resets — and returns `ignore`
for anything else so unrelated keys keep bubbling.

Both bounds come from `resolveColumnWidthBounds`, which every resize path shares
(pointer drag via `createResizeStartData`, keyboard stepping, and the announced
`aria-valuemin`/`aria-valuemax`) so they cannot drift apart.

**Persistence belongs to the action.** `useSetColumnSizing` writes _and_
persists, the same way `useSetColumnPinning` and `useSetColumnSorting` own
theirs, so a keypress or a double-click is a single call and there is no second
step to forget. (Reset used to forget it, silently leaving the old width in the
cookie for the next load.)

The one exception is a pointer drag: it emits a width every animation frame and
would re-serialize and rewrite the cookie ~60 times per gesture, so
`useColumnDragSession` previews frames through `useSetColumnSizingWithoutSync`
and persists once on mouse up. If you add a new way to resize a column, it wants
`useSetColumnSizing`; `useSetColumnSizingWithoutSync` is not in the actions
barrel and is only for a continuous gesture that commits at the end.

Visually the 8px grab zone straddles the cell's right border (`right: -4`),
overhanging into the neighbouring cell. Both halves land in the 6px
`paddingInline` of the cell they cover, so the handle never steals clicks from a
label or an actions menu — keep that in mind if the header cell's padding ever
shrinks. The visible 2px line is a `::before` fed by the
`--resize-handle-line-color` custom property, which is what lets a hover (or
focus) anywhere in the grab zone light the line. One caveat: every `<th>` is its
own stacking context, and pinned cells sit at `sticky + 2` versus a plain cell's
`sticky`, so the overhang of the column immediately left of a **right-pinned**
column is painted under it and grabs on 4px rather than 8px.

## Loading State

Header cells receive `isLoadingState` from `TableHeader` and render their local
shimmer overlay without subscribing to loading state individually.
