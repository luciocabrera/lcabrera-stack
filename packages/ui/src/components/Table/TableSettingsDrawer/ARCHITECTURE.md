# TableSettingsDrawer Architecture

## File Structure

```
TableSettingsDrawer/
├── index.ts                              → Barrel export: TableSettingsDrawer
├── TableSettingsDrawer.component.tsx      → Root: SidePanel composing header/body/footer
│
├── TableSettingsDrawerHeader/            → Title + pin/close toolbar
│   ├── TableSettingsDrawerHeader.component.tsx
│   ├── TableSettingsDrawerHeader.types.ts
│   └── TableSettingsDrawerHeader.test.tsx
│
├── TableSettingsDrawerBody/              → Tabbed sections container
│   ├── TableSettingsDrawerBody.component.tsx
│   ├── TableSettingsDrawerBody.types.ts
│   └── TableSettingsDrawerBody.test.tsx
│
├── TableSettingsDrawerFooter/            → Accept/Cancel buttons
│   ├── TableSettingsDrawerFooter.component.tsx
│   ├── TableSettingsDrawerFooter.types.ts
│   └── TableSettingsDrawerFooter.test.tsx
│
├── hooks/                                → Handlers shared across the drawer shell
│   ├── useCancelTableSettings.hook.ts     → Reset drawer state + close if unpinned (busy-guarded)
│   └── useCloseTableSettingsIfUnpinned.hook.ts → Close drawer unless pinned
│
├── TableDrawerContext/                   → Store-based context for drawer state
│   ├── TableDrawerContext.context.ts      → createContext
│   ├── TableDrawerContext.provider.tsx     → Provider: seeds both drafts from table state
│   ├── TableDrawerContext.types.ts        → TableDrawerColumnsState, ContextValue
│   ├── useTableDrawerContextValue.hook.ts → use(TableDrawerContext)
│   ├── useColumnsStore.hook.ts            → useSyncExternalStore + selector
│   ├── useGroupingStore.hook.ts           → useSyncExternalStore + selector (grouping draft)
│   │
│   ├── actions/                           → Action hooks (set/clear/reset/batch/stage)
│   │   ├── useBatchSetTableDrawerSettings → Push both drafts to the table in one commit
│   │   ├── useClearAllSettings            → Clear all column fields
│   │   ├── useClearColumnOrderSection     → Clear order + visibility + pinning
│   │   ├── useClearFilters                → Clear all filters
│   │   ├── useClearGrouping               → Stage grouping switched off
│   │   ├── useClearSorting                → Clear all sorting
│   │   ├── useOrderColumnsBySorting       → Reorder columns by sorting
│   │   ├── useResetColumnOrderAndVisibility → Reset order + visibility from table
│   │   ├── useResetFilters                → Reset filters from table
│   │   ├── useResetGrouping               → Reset grouping from table
│   │   ├── useResetSorting                → Starting order, or sorting from table
│   │   ├── useResetTableSettings          → Re-seed both drafts from the table
│   │   ├── useAddColumnAggregate          → Stage one more aggregate for a column
│   │   ├── useRemoveColumnAggregate       → Un-stage one of a column's aggregates, or all
│   │   ├── useReorderColumnAggregates     → Stage the aggregates in a new order, by row id
│   │   ├── useSetColumnFilters            → Set filters object
│   │   ├── useSetColumnPinning            → Set pinning state + sync draft order
│   │   ├── useSetColumnsOrder             → Set column order array
│   │   ├── useSetColumnsSizing            → Set column widths
│   │   ├── useSetColumnsSortings          → Set sorting array
│   │   ├── useSetColumnsVisibility        → Set visibility set
│   │   ├── useSetGrouping                 → Internal: the draft's grouping write path
│   │   ├── useSetGroupKeys                → Stage the whole ordered key list
│   │   ├── useSortByColumnOrder           → Create sorts from column order
│   │   └── useToggleGroupKey              → Stage adding / removing one key
│   │
│   └── selectors/                         → Selector hooks (read drawer state)
│       ├── useGetColumnFilters
│       ├── useGetColumnOrder
│       ├── useGetColumnPinning
│       ├── useGetColumnsSorting
│       ├── useGetColumnVisibility
│       ├── useGetGroupingAggregates
│       └── useGetGroupingKeys
│
├── GeneralSettingsSection/                → Cross-section clear/reset toolbars
│   ├── GeneralSettingsSection.component.tsx → Thin composition
│   ├── GeneralSettingsSection.types.ts
│   ├── AllSettingsSection/                → Clear/reset-all buttons
│   └── index.ts
│
├── DisplaySettingsSection/                → Width presets, row density, header density
│   ├── DisplaySettingsSection.component.tsx → Thin composition
│   ├── DisplaySettingsSection.types.ts
│   ├── ColumnWidthsSection/               → Width preset toggles (owns preset state)
│   ├── DensitySection/                    → A default option plus the four levels, staged until Accept
│   ├── utils/                             → buildPresetColumnSizing
│   └── index.ts
│
├── DetailsSection/                        → Read-only table metadata and metrics
│   ├── DetailsSection.component.tsx
│   ├── DetailsSection.types.ts
│   ├── DetailsSection.stylex.ts
│   └── index.ts
│
├── FiltersSection/                        → Multi-filter add/remove/expand/validate
│   ├── FiltersSection.component.tsx        → Orchestrator
│   ├── index.ts
│   ├── FiltersSection/utils/isFilterValid.util.ts
│   ├── AddFilterSection/                  → VirtualSelect for adding filters
│   ├── LockedFiltersList/                 → Read-only restrictions the table cannot change
│   ├── ActiveFiltersList/                 → Expandable filter items with FilterInputs
│   └── FiltersSectionToolbar/             → Expand/collapse/clear/reset filter (toolbar + footer)
│
├── SortingSection/                        → Multi-sort add/remove/reorder
│   ├── SortingSection.component.tsx        → Orchestrator
│   ├── SortingSection.types.ts
│   ├── index.ts
│   ├── AddSortSection/                    → VirtualSelect for adding sorts
│   ├── ActiveSortList/                    → DraggableList of sorts
│   ├── SortingSectionToolbar/             → Sort/clear/reset (toolbar + footer)
│   ├── hooks/                             → useGroupedSortScope (which terms the read applies)
│   └── utils/
│
├── GroupingSection/                       → Multi-key grouping + aggregate selection
│   ├── GroupingSection.component.tsx       → Orchestrator
│   ├── GroupingSection.test.tsx            → Staging + navigation-count integration test
│   ├── GroupingSection.types.ts
│   ├── index.ts
│   ├── AddGroupKeySection/                → VirtualSelect for adding a group key
│   ├── ActiveGroupKeyList/                → DraggableList of applied keys
│   ├── AddAggregateSection/               → Column → legal-function selects
│   ├── ActiveAggregateList/               → DraggableList of staged aggregates
│   ├── GroupingSectionToolbar/            → Clear/reset grouping (toolbar + footer)
│   └── utils/
│
└── ColumnOrderSection/                    → Drag-drop column order + pin + visibility
    ├── ColumnOrderSection.component.tsx    → DraggableList + this section's modals
    ├── ColumnOrderSection.types.ts         → Conflict resolution types
    ├── index.ts
    ├── ColumnOrderSectionContext/          → Nested context for modal state
    ├── ColumnOrderSectionToolbar/          → Order/clear/reset (toolbar + footer)
    ├── OrderConflictModal/                → Order/pin conflict resolution radio
    ├── PinConflictModal/                  → Pin contiguity conflict resolution
    ├── UnpinConflictModal/                → Unpin gap conflict resolution
    └── utils/                             → 9 pin/order conflict utilities
```

## Dependencies

```mermaid
graph LR
  TSD["TableSettingsDrawer"] --> SidePanel
  TSD --> TSDHeader["TableSettingsDrawerHeader"]
  TSD --> TSDBody["TableSettingsDrawerBody"]
  TSD --> TSDFooter["TableSettingsDrawerFooter"]
  TSD --> CancelHook["useCancelTableSettings"]

  TSDHeader --> SidePanelHeader
  TSDHeader --> SidePanelHeaderToolbar
  TSDHeader --> SidePanelTitle
  TSDHeader --> SettingsIcon
  TSDHeader --> CancelHook
  TSDHeader --> TableConfigContext

  TSDBody --> SidePanelBody
  TSDBody --> Tabs
  TSDBody --> TableConfigContext

  TSDFooter --> SidePanelFooter
  TSDFooter --> ActionButtons
  TSDFooter --> CancelHook
  TSDFooter --> CloseHook["useCloseTableSettingsIfUnpinned"]
  TSDFooter --> TableDrawerContext

  CancelHook --> CloseHook
  CancelHook --> TableDrawerContext
  CloseHook --> TableConfigContext

  TableDrawerContext --> useStore["useStore (custom hook)"]
  TableDrawerContext --> TableConfigContext

  GeneralSettingsSection --> TableDrawerContext
  GeneralSettingsSection --> TableConfigContext
  GeneralSettingsSection --> FiltersSectionToolbar
  GeneralSettingsSection --> SortingSectionToolbar
  GeneralSettingsSection --> ColumnOrderSectionToolbar
  GeneralSettingsSection --> GroupingSectionToolbar

  DisplaySettingsSection --> TableDrawerContext
  DisplaySettingsSection --> TableConfigContext
  DisplaySettingsSection --> TableDensityContext

  GroupingSection --> TableDrawerContext
  GroupingSection --> TableConfigContext

  DetailsSection --> TableConfigContext
  DetailsSection --> TableDataContext

  FiltersSection --> TableDrawerContext
  FiltersSection --> TableConfigContext
  FiltersSection --> FilterInputs["Table/filters/FilterInputs"]
  FiltersSection --> VirtualSelect

  SortingSection --> TableDrawerContext
  SortingSection --> TableConfigContext
  SortingSection --> DraggableList
  SortingSection --> VirtualSelect2["VirtualSelect"]

  GroupingSection --> TableDrawerContext
  GroupingSection --> TableConfigContext
  GroupingSection --> DraggableList3["DraggableList (keys and aggregates)"]
  GroupingSection --> VirtualSelect3["VirtualSelect"]

  ColumnOrderSection --> TableDrawerContext
  ColumnOrderSection --> TableConfigContext
  ColumnOrderSection --> ColumnOrderSectionContext
  ColumnOrderSection --> DraggableList2["DraggableList"]
  ColumnOrderSection --> PinSideModal["PinSideModal (shared)"]
```

## Render Flow

```mermaid
graph TD
  A["TableSettingsDrawer renders SidePanel"] --> O["TableSettingsDrawerHeader: Settings icon + title + pin/close toolbar"]
  A --> P["TableSettingsDrawerBody: Tabs component"]
  A --> Q["TableSettingsDrawerFooter: Accept + Cancel buttons"]

  O --> W{"Toggle pin?"}
  W -->|Yes| X["set isTableSettingsPinned"]
  O --> C2{"Toolbar close?"}
  C2 -->|Yes| V

  P --> D["Build tabs array"]

  D --> E["Tab: General"]
  E --> F["GeneralSettingsSection"]

  D --> E2["Tab: Details"]
  E2 --> F2["DetailsSection"]

  D --> G["Tab: Filters"]
  G --> H["FiltersSection"]

  D --> I["Tab: Sorting"]
  I --> J["SortingSection"]

  D --> I2["Tab: Grouping (only when isGroupingEnabled)"]
  I2 --> J2["GroupingSection"]

  D --> K["Tab: Columns"]
  K --> L["ColumnOrderSectionProvider"]
  L --> M["ColumnOrderSection"]

  D --> K2["Tab: Display"]
  K2 --> M2["DisplaySettingsSection"]

  Q --> R{"Accept?"}
  R -->|Yes + invalid filters| S["notify('Invalid filters') + keep drawer open"]
  R -->|Yes + valid filters| T["batchSetTableDrawerSettings()"]
  T --> U{"Pinned?"}
  U -->|Yes| K1["Keep drawer open"]
  U -->|No| K2["set isTableSettingsOpen=false"]
  Q --> C{"Cancel?"}
  C -->|Yes| V["useCancelTableSettings: resetTableSettings()"]
  A --> C3{"Panel close?"}
  C3 -->|Yes| V
  V --> P2{"Pinned?"}
  P2 -->|Yes| K3["Keep drawer open"]
  P2 -->|No| K4["set isTableSettingsOpen=false"]
```

## State Management: TableDrawerContext

Store-based context pattern using `useStore` + `useSyncExternalStore`, with
one action hook per staged change and one selector hook per staged value.

See [TableDrawerContext/ARCHITECTURE.md](TableDrawerContext/ARCHITECTURE.md) for full details.

**Key flows**:

- **Accept**: `useBatchSetTableDrawerSettings` reads both drawer drafts — column
  state and grouping — and pushes them to `TableConfigContext` through one
  `useBatchSetTableSettings` call, which issues exactly one persistence write and
  therefore one navigation
- **Invalid accept**: `notify(...)` sends a warning through the app-level `NotificationProvider`; the viewport is rendered once at the root, not inside the drawer
- **Pin state**: `isTableSettingsPinned` is owned by `TableConfig.metaStore`, not local component state
- **Expanded filter children state**: `tableSettingsExpandedFilters` is owned by `TableConfig.metaStore` and restored by `FiltersSection`
- **Selected tab state**: `tableSettingsSelectedTab` is owned by `TableConfig.metaStore` and wired through controlled `Tabs`
- **Tab order**: `settingsTabOrder` is owned by `TableConfig.metaStore` too, and
  it governs the column drawer's strip as well as this one — the order is stated
  in roles, and each drawer's own tab keys map onto them, so the column drawer's
  `pinning` fills the `columns` role. Nothing in either drawer writes it: the
  reader sets it once on the Settings page's Table Panel tab, which stores
  `tablePanel.settingsTabOrder` in the global-settings cookie, and
  `readTableLoaderStateFromRequest` puts it in `metaState`. Which order the tabs
  sit in is the same answer on every table, so it is a global preference with no
  per-table form
  ([ADR-114](../../../../../../docs/decisions/ADR-114-the-settings-panel-takes-the-shape-the-reader-gives-it.md)
  introduced the order,
  [ADR-115](../../../../../../docs/decisions/ADR-115-the-settings-panel-separates-what-the-table-asks-from-how-the-panel-is-shaped.md)
  moved it out of the table)
- **Panel width**: `settingsPanelWidth` is owned by `TableConfig.metaStore`, written
  per frame while the splitter is dragged and persisted once the gesture ends. A
  pinned panel is drawn no wider than `pinnedPanelRoom`
- **Close**: `hooks/useCloseTableSettings` (the header toolbar close and the
  panel's own `onClose`) drops the draft and closes, pinned or not. The pin stays
  saved. `useReturnSettingsFocus` in `TableDrawersSection` gives the focus back,
  whichever way the panel closed
- **Cancel**: `hooks/useCancelTableSettings` (the footer Cancel button) calls
  `useResetTableSettings()` to read current table state back into the drawer
  store, then `hooks/useCloseTableSettingsIfUnpinned` closes only when
  unpinned; the whole flow no-ops while busy. It re-seeds the grouping draft
  too, so discarding a grouping edit costs no navigation and no loader run

## Tab Sections

All sections follow a consistent pattern: they use SidePanel sub-components for layout,
read/write state through TableDrawerContext actions and selectors, and each features
a toolbar in dual-variant mode.

| Section                  | Tab      | Features                                                                                                                                                                                                                                                                         |
| ------------------------ | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GeneralSettingsSection` | General  | The clear/reset pair for filters, sorting, columns and grouping (the last only where the route declared `isGroupingEnabled`), plus all-settings clear/reset                                                                                                                      |
| `DetailsSection`         | Details  | Required row counts, optional table/schema, technical metadata                                                                                                                                                                                                                   |
| `FiltersSection`         | Filters  | Add/remove/expand filters, FilterInputs, validation, plus the read-only restrictions below                                                                                                                                                                                       |
| `SortingSection`         | Sorting  | Add/remove/reorder sorts, direction toggle                                                                                                                                                                                                                                       |
| `GroupingSection`        | Grouping | Its own sub-tab strip — Group Keys, Aggregates, Advanced (the last only where `useHasAdvancedSettings` says a totals control can render). Tab present only where the route declared `isGroupingEnabled`. See [GroupingSection/ARCHITECTURE.md](GroupingSection/ARCHITECTURE.md). |
| `ColumnOrderSection`     | Columns  | Drag-drop reorder, pin toggle, visibility toggle, conflict and grouping-prompt modals. See [ColumnOrderSection/ARCHITECTURE.md](ColumnOrderSection/ARCHITECTURE.md).                                                                                                             |
| `DisplaySettingsSection` | Display  | Column-width presets, row density and header density; each density group leads with a default option that clears the table's own level                                                                                                                                           |

### The edges of a tab

The content of every tab, sub-tabs included, has the same space on both sides,
and keeps its place and width when a scroll bar appears.
`TableSettingsDrawerBody` provides `TabsPanelEdgesContext` around its `Tabs`, and
`TabsContent` then reserves the bar's room on both edges
(`scrollRoom.bothEdges`; its `SidePanelBody` has `hasScrollRoom={false}`) and takes that room out of the padding:
`100cqi` is the width of `SidePanelBody`, `100%` the width between the two
gutters, so half the difference is one bar. The total is `spacing.sm`, as in the
panel's footer, so the content ends where Accept and Cancel end. The panel asks
for a `thin` bar, which fits in `spacing.sm`; a browser that draws one of 15px
gives 17px on each side, still equal. An overlay bar takes no room and changes
nothing.

The context goes on to the tabs inside a tab without padding, which then hold the
room instead of the tab around them. It ends at a tab with padding, whose own
tabs are narrower than the panel. `ColumnSettingsDrawerBody` does the same.

`Tabs` may be shorter than its content (`minHeight: 0`), so in Grouping the open
sub-tab scrolls and the toolbar under it stays in view.

### A filter the table cannot change

The Filters tab shows **two** lists, and the split is which store they come out
of. `ActiveFiltersList` reads the drawer's draft `columnFilters` — the reader's
own, each removable, each editable. `LockedFiltersList` reads
`metaState.lockedFilters`, written by the loader and never by this side, and
renders no control over it.

That split is the whole wiring: `Clear Filters` and `Reset Filters` write the
draft, so they cannot reach a restriction, and `Active Filters (n)` keeps
counting only what the drawer can change. The locked list carries its own heading
and its own count, and renders `refusal` in place of an empty list.

Why it is a separate list rather than read-only rows in the first one, why an
empty list is the one thing it must not draw, and why none of it becomes a
`ColumnFilter` are
[ADR-094](../../../../../../docs/decisions/ADR-094-a-scoped-table-states-its-restriction-and-opens-declared.md).

### What a collapsed filter says

`FilterItemHeader` writes the condition of a collapsed, valid filter beside the
column's name, from `getFilterSummary`. An open item leaves it out, since its
fields already show it, and a filter that is not valid keeps its badge alone.
Days and amounts come
from the cells' formatter (`formatCellText`), and an option of a static list has
the label its filter's select shows. A cell of that column draws the stored
value unless the column renders the label itself. An option list fetched from
the server has no labels here, and its summary shows the values.

### Section Toolbar Pattern

Filters, Sorting, Grouping, and ColumnOrder sections each have a `*SectionToolbar` sub-component
that renders in two variants controlled by a `variant` prop:

| Variant     | Placement              | Button Style            | Shows Labels?  |
| ----------- | ---------------------- | ----------------------- | -------------- |
| `'toolbar'` | SidePanelSectionHeader | `ghost`, `mini`, `auto` | No (icon only) |
| `'footer'`  | Below the section      | `outline`, `sm`, `full` | Yes            |

Each toolbar provides section-specific actions (clear, reset, and special operations).
GeneralSettingsSection reuses all four toolbars in their `'footer'` variant. The
Grouping one renders there only where the route declared `isGroupingEnabled`,
and returns nothing of its own where grouping is locked.

## Nested Context Architecture

```mermaid
graph TD
  subgraph "TableConfigContext (external)"
    TCC["columnsStore + metaStore"]
  end

  subgraph "TableDrawerContext"
    TDC["columnsStore + groupingStore (drawer-local copies)"]
  end

  subgraph "ColumnOrderSectionContext"
    COSC["modalsStore (pin/order conflict state)"]
  end

  TCC -->|"init + reset"| TDC
  TDC -->|"accept"| TCC
  TDC -->|"read/write"| COSC
```

Three context layers:

1. **TableConfigContext** (external) — source of truth for the table
2. **TableDrawerContext** — local working copies of column state and grouping
3. **ColumnOrderSectionContext** — modal state for pin/order conflict resolution

## Consumers

Used in `TableDrawersSection` which wraps it with `TableDrawerProvider`:

```
<TableDrawerProvider>
  <TableSettingsDrawer
    isBusy={isLoadingMore || (isLoading && isTableSettingsPinned)}
  />
</TableDrawerProvider>
```

When load-more is in progress, or when the persisted drawer state is pinned+open
during initial loading, `TableDrawersSection` still renders this component and passes
`isBusy=true`. Controls remain visible but become non-interactive and
render shimmer overlays to preserve layout and avoid loading shifts.
