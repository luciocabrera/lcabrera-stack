# TableConfig Context Architecture

Central configuration context that manages **column settings**, **UI meta state**
and **row grouping** through four independent stores. This is the primary source
of truth for how columns are displayed, filtered, sorted, grouped, pinned, and
sized.

## File Structure

```
TableConfig/
├── TableConfigContext.context.ts            → createContext (undefined default)
├── TableConfigContext.provider.tsx           → Provider: seeds stores from the first snapshot, then syncs later prop identities through `syncStoreFromProps`
├── TableConfigContext.types.ts              → ContextValue (columnsStore + expansionStore + groupingStore + metaStore + onDrillGroup)
├── TablePersistenceContext.context.ts       → The route-level layout's cookie submitters; absent, persist actions apply in memory only
├── useTableConfigContextValue.hook.ts       → use(TableConfigContext) with guard
├── index.ts                                 → Barrel: TableConfigProvider, hooks
│
├── columns/                                 → Column-related store, actions, selectors
│   ├── useColumnsStore.hook.ts              → Resolves the config columnsStore, delegates to useStoreSelector
│   │
│   ├── actions/                                 → Public API: every hook here is an executable action, all barrel-exported
│   │   ├── hooks/                               → Internal to actions/ — shared hooks, never barrel-exported
│   │   │   ├── usePersistTableStateAction.hook.ts → Cookie persistence through TablePersistenceContext, used by six actions
│   │   │   └── usePersistColumnSizingAction.hook.ts → Reads the store + submits the current widths via TablePersistenceContext (server action)
│   │   ├── utils/buildPersistencePayload.util.ts       → Shared persistence-entry builder for batch settings hooks
│   │   ├── utils/resolveBatchColumnSettingsUpdate.util.ts → Build next derived column config slices for one batch column update
│   │   ├── utils/resolveBatchTableSettingsUpdate.util.ts → Build next derived column config slices for one table-wide settings update
│   │   ├── utils/commitPinningAndOrderUpdate.util.ts → Shared persist+store commit helper for pinning actions
│   │   ├── utils/commitResolvedVisibilityState.util.ts → Shared persist+store commit helper for visibility actions
│   │   ├── utils/buildColumnSizingCookieEntry.util.ts → Pure: build the columnSizing cookie entry (serialize widths, scoped by appId + persistenceKey)
│   │   ├── utils/resolveColumnPinningUpdate.util.ts  → Build next pinning state + synced order for one pinning change
│   │   ├── utils/resolveColumnSizingUpdate.util.ts   → Build next sizing map + pinned offsets for one column resize
│   │   ├── utils/resolveColumnVisibilityUpdate.util.ts → Build next columnVisibility Set for one column show/hide
│   │   ├── utils/writeColumnSizing.util.ts       → Shared: write one column's width + recompute pinned offsets
│   │   ├── useBatchSetColumnSettings.hook.ts    → Bulk-update multiple column fields
│   │   ├── useBatchSetTableSettings.hook.ts     → Push settings from drawer → store
│   │   ├── useClearColumnFilters.hook.ts        → Remove the filters of some columns in one write
│   │   ├── useResetColumnFilter.hook.ts         → Clear filter for one column
│   │   ├── useSetColumnFilter.hook.ts           → Set filter for one column
│   │   ├── useSetColumnPinning.hook.ts          → Set pinning state
│   │   ├── useSetColumnSizing.hook.ts           → Set a column width and persist it
│   │   ├── useSetColumnSizingWithoutSync.hook.ts → Set a column width, skip the cookie write (drag frames only)
│   │   ├── useSetColumnSorting.hook.ts          → Set sorting state
│   │   ├── useSetColumnVisibility.hook.ts       → Show/hide a single column directly on the live store (not a drawer draft)
│   │   └── useSyncColumnsSizing.hook.ts         → Persist the stored widths without changing any
│   │
│   └── selectors/
│       ├── useGetColumnFilter.hook.ts           → One column's filter by key (granular)
│       ├── useGetColumnFilters.hook.ts          → All column filters
│       ├── useGetPinnedColumnPartition.hook.ts           → Pre-split pinning partition (derived)
│       ├── useGetColumnOrder.hook.ts            → Column order array
│       ├── useGetColumnPinning.hook.ts          → Pinning state { left, right }
│       ├── useGetColumnSizing.hook.ts           → Column width map (whole map)
│       ├── useGetColumnWidth.hook.ts            → Single column's width by key (granular)
│       ├── useGetColumnVisibility.hook.ts       → Hidden columns set
│       ├── useGetColumns.hook.ts                → Raw column definitions
│       ├── useGetColumnsSorting.hook.ts         → Sorting state array
│       ├── useGetDeclaredColumn.hook.ts         → Single column as the consumer declared it, by key
│       ├── useGetColumnSortPlace.hook.ts        → One column's place in a sort of two or more, with their count (granular)
│       ├── useGetNormalizedColumn.hook.ts       → Single normalized column by key
│       ├── useGetPinnedColumnInfo.hook.ts       → Single column's pinned-offset entry by key (granular), with the room of the sort signs
│       └── useGetPinnedColumnOffsets.hook.ts    → Pinned offsets, whole map (derived), with the room of the sort signs
│
├── meta/                                    → UI meta store, actions, selectors
│   ├── useMetaStore.hook.ts                 → useSyncExternalStore + selector
│   │
│   ├── actions/
│   │   ├── utils/getNextStatePatch.util.ts                → Build drawer-open state patches while preserving the restore snapshot
│   │   ├── utils/getNextToggleColumnSettingsStatePatch.util.ts → Build the next patch when toggling the column-settings drawer
│   │   ├── useSetTableColumnSelectedKey.hook.ts          → Track selected column
│   │   ├── useToogleTableIsColumnSettingsOpen.hook.ts    → Toggle column settings drawer
│   │   └── useToogleTableIsTableSettingsOpen.hook.ts     → Toggle table settings drawer
│   │
│   └── selectors/
│       ├── useGetTableColumnSelectedKey.hook.ts          → Selected column key
│       ├── useGetTableAdditionalMetadata.hook.ts         → Optional custom metadata map
│       ├── useGetTableDensity.hook.ts                    → Resolved body density level
│       ├── useGetTableHasColumnLines.hook.ts             → Column lines toggle
│       ├── useGetTableHeaderDensity.hook.ts              → Resolved header density level
│       ├── useGetTableHeaderRowHeight.hook.ts            → Resolved header row height
│       ├── useGetTableInitialPageSize.hook.ts            → Initial page size value
│       ├── useGetTableIsBordered.hook.ts                 → Border toggle
│       ├── useGetTableIsColumnSettingsOpen.hook.ts       → Column settings open state
│       ├── useGetTableIsRounded.hook.ts                  → Rounded-corners toggle
│       ├── useGetTableIsStriped.hook.ts                  → Striped rows toggle
│       ├── useGetTableIsTableSettingsOpen.hook.ts        → Table settings open state
│       ├── useGetTableOverscan.hook.ts                   → Virtual scroll overscan
│       ├── useGetTablePersistenceKey.hook.ts             → Persistence key
│       ├── useGetTablePlaceholderRowCount.hook.ts        → Placeholder row count
│       ├── useGetTableRowHeight.hook.ts                  → Resolved body row height
│       ├── useGetTableSchemaName.hook.ts                 → Optional schema name
│       ├── useGetTableTableName.hook.ts                  → Optional table name
│       ├── useGetTableThreshold.hook.ts                  → Fetch-more threshold
│       ├── useGetTableTitlePlural.hook.ts                → Plural table title string
│       └── useGetTableTitleSingular.hook.ts              → Singular table title string
│
├── grouping/                                → Row grouping store, actions, selectors (ADR-061)
│   ├── useGroupingStore.hook.ts             → Resolves the config groupingStore, delegates to useStoreSelector
│   │
│   │  Everything here is the **live** store — the surface is the column-header
│   │  menu, which acts immediately. The settings drawer stages into its own
│   │  grouping draft (`TableSettingsDrawer/TableDrawerContext`) and commits
│   │  through `useBatchSetTableSettings`, so whole-list replace and whole-map
│   │  read live there rather than here.
│   │
│   ├── utils/areGroupKeysLegal.util.ts      → Pure predicate shared by both write paths: within the depth cap, and no key repeated
│   ├── utils/areGroupAggregatesLegal.util.ts → Pure predicate at the seed boundary: no (columnKey, fn) pair repeated — the guard the map shape used to make unnecessary
│   │
│   ├── actions/
│   │   ├── utils/applyGroupingReducer.util.ts       → Pure: apply an action's reducer to the caller's snapshot and resolve the result; shared with the drawer's draft write path
│   │   ├── utils/resolveTableGroupingUpdate.util.ts → Pure: one interaction's grouping change as data (updated / unchanged); refuses an illegal key list whole
│   │   ├── utils/toggleTableGroupKey.util.ts        → Pure: append a key at the tail, or remove it
│   │   ├── utils/addTableColumnAggregate.util.ts    → Pure: append one (columnKey, fn) pair, guarded against a duplicate
│   │   ├── utils/removeTableColumnAggregate.util.ts → Pure: remove one pair, or every aggregate on a column
│   │   ├── utils/setTableGroupingMode.util.ts       → Pure: set which grouping sets the read emits, keys and aggregates untouched (the drawer's `useSetGroupingMode` is its only caller — the mode has no apply-immediately surface)
│   │   ├── utils/resolveGroupingColumnsPatch.util.ts → Pure: the derived columns-store patch a grouping change produces — the key hoist follows the keys (ADR-080)
│   │   ├── useSetTableGrouping.hook.ts      → **Internal**: the single write path, taking a reducer so the store is read once
│   │   ├── useToggleTableGroupKey.hook.ts   → Add/remove one key (header menu)
│   │   ├── useAddTableColumnAggregate.hook.ts → Apply one more aggregate to a column
│   │   ├── useRemoveTableColumnAggregate.hook.ts → Remove one of a column's aggregates, or all of them
│   │   └── useClearTableGrouping.hook.ts    → Clear every key and every aggregate
│   │
│   ├── utils/resolveGroupPathKey.util.ts    → Pure: a group's identity as one string — the key expansion is stored under, and the one `resolveRowKey` gives a group row
│   │
│   └── selectors/
│       ├── useGetTableGroupingKeys.hook.ts       → The applied group keys, in nesting order
│       └── useGetTableGroupingAggregates.hook.ts  → Every applied (columnKey, fn) aggregate, in order — the state's own array, so the snapshot is stable
│
├── expansion/                               → Which group rows are folded, and which have fetched their own rows (ADR-061, ADR-067, ADR-079, ADR-103)
│   ├── useExpansionStore.hook.ts            → Resolves the config expansionStore, delegates to useStoreSelector
│   │
│   │  A separate store from grouping, and the reason is the loader boundary:
│   │  `TableGroupingState` is also the URL codec's and the loader's type, and a
│   │  `Set` does not cross it (ADR-009).
│   │
│   │  The `utils/`, `actions/` and `selectors/` under it were enumerated here
│   │  file by file, and that listing was a copy of `ls` that went stale inside
│   │  one pull request — it still named a util ADR-103 deletes and a selector it
│   │  renames. `ls` and `packages/ui/src/INVENTORY.md` are the two surfaces that
│   │  stay true, and the invariant worth knowing is not a filename: every read
│   │  of the toggled set goes through `isGroupCollapsed`, because membership
│   │  means collapsed under one default and expanded under the other (ADR-103).
│
├── utils/
  ├── getInitialColumnsState.util.ts       → Build initial columns state from props; synthesizes the `actions` column via `resolveTableActionsColumn` when `crud.read/update/delete` is enabled (or a consumer `actions` column is declared), and only force-pins it right when it actually exists
  ├── getInitialExpansionState.util.ts     → No group folded away from `defaultFold`. Expansion does not travel in the URL, but that default does: it is the reader's Global Settings answer, arriving through the loader's meta (ADR-067, ADR-103)
  ├── getInitialGroupingState.util.ts      → Build initial grouping state from the grouping seed the loader applied (`TableGroupingState`, including `totalsPlacement`)
  ├── getInitialMetaState.util.ts          → Build initial meta state from props
  └── index.ts                             → Barrel: utils
```

## Multi-Store Pattern

```mermaid
graph LR
  subgraph "TableConfigContext"
    Provider["TableConfigProvider"]
    Provider -->|"getInitialColumnsState()"| CS["columnsStore (TStore)"]
    Provider -->|"getInitialGroupingState()"| GS["groupingStore (TStore)"]
    Provider -->|"getInitialExpansionState()"| ES["expansionStore (TStore)"]
    Provider -->|"getInitialMetaState()"| MS["metaStore (TStore)"]

    CS -->|"get / set / subscribe"| ColState["TableColumnsState"]
    GS -->|"get / set / subscribe"| GrpState["TableGroupingState"]
    ES -->|"get / set / subscribe"| ExpState["TableGroupExpansionState"]
    MS -->|"get / set / subscribe"| MetState["TableMetaState"]
  end

  useColumnsStore["useColumnsStore(selector)"] -->|"useSyncExternalStore"| CS
  useGroupingStore["useGroupingStore(selector)"] -->|"useSyncExternalStore"| GS
  useExpansionStore["useExpansionStore(selector)"] -->|"useSyncExternalStore"| ES
  useMetaStore["useMetaStore(selector)"] -->|"useSyncExternalStore"| MS
```

The stores are kept separate so column-heavy updates (filters, sorting, reorder)
do not trigger re-renders in components that only read meta state (density, title),
and vice versa.

**Why grouping is here and not on the data context.** `TableConfigProvider` sits
outside the Suspense boundary and stays mounted across navigations, while
`TableDataProvider` sits inside it and is re-created from each navigation's
resolved promise. A grouping change _causes_ a navigation, so grouping state on
the data context would be wiped by its own effect — and expansion, which joins
this store next, is re-applied by group path after exactly that refetch
(ADR-061). `TableConfigContext.provider.test.tsx` pins this with mount counts on
both halves rather than by assuming it.

## Columns State Shape

```typescript
TableColumnsState<TData> = {
  columns: ColumnDef<TData>[];           // Raw column definitions
  columnFilters: ColumnFilters;          // Record<string, ColumnFilter>
  pinnedColumnPartition: PinnedColumnPartitionState;       // Pre-split { leftPinnedCols, centerCols, rightPinnedCols }
  columnOrder: ColumnOrderState;         // string[]
  columnPinning: ColumnPinningState;     // { left: string[], right: string[] }
  columnSizing: ColumnSizingState;       // Record<string, number>
  columnVisibility: Set<string>;         // Hidden column keys
  sorting: SortingState[];               // Active sort entries
  effectiveColumns: EffectiveColumn[];   // Columns with applied settings
  normalizedColumns: NormalizedColumn[]; // Flat enriched column descriptors
  pinnedColumnOffsets: PinnedColumnOffsetsState; // Pre-computed sticky offsets
  staticKeys: Set<string>;              // Non-reorderable column keys
};
```

## Grouping State Shape

```typescript
TableGroupingState = {
  aggregates: readonly TableColumnAggregate[]; // Ordered (columnKey, fn) pairs, no pair repeated — a column may carry several measures at once (#831). It travels in the compact URL param as an ordered array of `"<columnKey>:<fn>"` tokens, and is still the shape of the #569 deferral: no state here describes a *filtered* aggregate
  shares: readonly TableColumnAggregate[];     // Which measures render as a share of the grand total. It names an aggregate rather than a column, because `sum` and `count` are both shareable and a column may carry both (ADR-086, widened by #831)
  keys: readonly string[];           // Applied group keys, in the query's nesting order
  mode: TableGroupingMode;           // `flat` (one set) or `rollup` (one per prefix, plus the grand total). Duplicated from `@lcabrera/server`'s `GroupingMode`; `cube` is deliberately absent because its sets are not prefixes and nothing renders a lattice as a tree (#574)
  totalsPlacement: TableTotalsPlacement; // Query setting: the grouped `ORDER BY` direction for totals (ADR-118)
};
```

**A grouping change writes the columns store too.** The layout a grouped grid
paints — the group keys hoisted to the head of the order and the left pin, and
forced visible — is a _derivation_ of this state, not a member of it (ADR-080),
so `useSetTableGrouping` re-derives the columns store's view slices in the same
interaction, from one snapshot of each store. What it does not touch is
`columns`, `columnOrder`, `columnPinning` or `columnVisibility`: the hoist must
reach neither the persisted layout nor the settings drawer, which is what lets
ungrouping restore the user's layout with no snapshot to keep.

## Expansion State

The shape was declared here in TypeScript and the declaration was wrong the day
`defaultFold` landed, so it is gone: `TableGroupExpansionState` in
`Table.types.ts` is the one place it is stated. What that copy could not say, and
what a reader has to know, is below.

**The set holds the exceptions, not the collapsed paths.** Membership means
collapsed under an `expanded` default and expanded under a `collapsed` one, which
is why `isGroupCollapsed` is the only thing allowed to read it
([ADR-103](../../../../../../../docs/decisions/ADR-103-the-expansion-set-holds-the-exceptions-to-a-default-fold.md)).
Storing exceptions is what lets a group that has not loaded yet still follow the
reader's default — naming the collapsed paths needs the data first.

**Why a separate store.** It is not a field on `TableGroupingState` because that
type is also the URL codec's and `createTableRouteLoader`'s — everything in it
crosses the single-fetch boundary, where a `Set` does not survive (ADR-009,
ADR-067).

## Meta snapshot

`metaStore` holds capability and chrome as `TableMetaState` =
`TableCapabilityState & TableChromeState`. The grouping query is not on that
snapshot: it lives on `groupingStore` as `TableGroupingState`, including
`totalsPlacement`. Filter-options failures write `TableResponseError` on the
column in `filtersDataStore`. Grid load-more writes the same union on
`dataStore`. There is no string `error` on meta ([ADR-118](../../../../../../../docs/decisions/ADR-118-split-tablemetastate-into-capability-grouping-query-and-chrome.md)).

UI-flags persistence is a full replacement of `PersistedUiState`.
`usePersistTableUiFlagsAction` fills `totalsPlacement` from `groupingStore`
when the caller omits it, so a chrome-only write cannot drop a live `'first'`.
An explicit argument still wins — that is how a grouping accept writes the
placement it just applied.

The members of each slice are declared on the types in `Table.types.ts`.

## Provider Initialization

```mermaid
graph TD
  A["TableConfigProvider receives columns + config props"]
  A --> B["getInitialColumnsState(columnsState, crud)"]
  A --> C["getInitialMetaState(metaState)"]
  A --> G["getInitialGroupingState(groupingState)"]
  A --> GE["getInitialExpansionState() — nothing collapsed, no loader seed"]
  B --> B1["resolveTableActionsColumn(columns, crud)"]
  B1 --> D["useStore(columnsInitial) → columnsStore"]
  C --> E["useStore(metaInitial) → metaStore"]
  G --> H["useStore(groupingInitial) → groupingStore"]
  GE --> HE["useStore(expansionInitial) → expansionStore"]
  D --> F["Provide { columnsStore, expansionStore, groupingStore, metaStore } via TableConfigContext"]
  E --> F
  H --> F
  F --> Gfx["effect on groupingState identity → groupingStore, then re-derive columnsStore"]
  F --> Mfx["effect on metaState identity → metaStore, current snapshot under the overlay, then re-derive columnsStore"]
  F --> Cfx["effect on columnsState / columnAxisEmitted identity → columnsStore, live layout under the overlay"]
```

Later props follow the same hydration rule as `TableDataProvider` (`packages/ui/src/PATTERNS.md` → Store provider hydration): one effect per snapshot identity, so a later `columnsState` does not reseed grouping or meta. The columns and meta syncs re-read the live snapshot first, then overlay the incoming prop, so omitted fields stay. Columns are derived from grouping and meta as well, so the grouping and meta effects end by re-deriving the columns store through a `useEffectEvent` that reads the latest `columnsState` without depending on it — the columns effect itself depends only on the props it reads, and a later `columnsState` still does not reseed grouping or meta. When `isColumnLayoutTransient` is set, order/pin/size/visibility stay on the store even if the incoming snapshot names empty ones. Expansion only patches `defaultFold` and `hasSingleRowSubtotals` from `metaState` (`toExpansionSettings`), so the toggled-path set is UI-owned.

A column's `render` does not wait for that effect. `DeclaredColumnsContext` carries the `columns` of the current render, and `useGetPinnedColumnPartition` puts each one's `render` on the stored column with the same key (`applyDeclaredRenders`), so a controlled input drawn by a function that closes over the application's state never gets the previous value back. A stored column without a `render` keeps none until the effect has run: its cell draws plain text until then, so there is no input to protect, and a column whose `render` the store left out on purpose stays as derived. Everything else about a column comes from the store.

Consumers no longer need to declare an `actions` column by hand: `crud` is
threaded from `metaState.crud` into `getInitialColumnsState`, which appends
the synthesized column (and force-pins it right) whenever `read`/`update`/
`delete` is enabled. `crud.create` alone never adds it (header-only, no row
id). A consumer-declared `key: 'actions'` column (e.g. with a custom `render`
for extra menu items) is still honored and merged onto the defaults.

Session hydration now happens in route `clientLoader`s before the table mounts,
so SSR and the initial client render already agree on the seeded state.

## Testing Pattern

- `columns.hooks.test.tsx`, `meta.hooks.test.tsx` and `grouping.hooks.test.tsx` share a common store scaffold through [createMockStore.util.ts](../../../../utils/tests/createMockStore.util.ts).
- Columns action-hook tests share a dedicated mock wiring utility via [createTableConfigColumnsActionMocks.util.ts](../../../../utils/tests/createTableConfigColumnsActionMocks.util.ts).
- Tests keep `vi.mock(...)` stable while reassigning local store instances in `beforeEach`, which avoids `vi.hoisted` initialization-order pitfalls.

## Columns Actions

| Hook                            | Reads From     | Writes To      | Description                                                                                                                                      |
| ------------------------------- | -------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `useBatchSetColumnSettings`     | —              | `columnsStore` | Bulk-set multiple column fields at once                                                                                                          |
| `useBatchSetTableSettings`      | —              | `columnsStore` | Push all settings from TableSettingsDrawer                                                                                                       |
| `useClearColumnFilters`         | —              | `columnsStore` | Remove the filters of the given columns in one write, as one history step                                                                        |
| `useResetColumnFilter`          | —              | `columnsStore` | Remove filter for a single column                                                                                                                |
| `useSetColumnFilter`            | —              | `columnsStore` | Set filter value for a single column                                                                                                             |
| `useSetColumnPinning`           | `columnsStore` | `columnsStore` | Update pinning, keep column order synced (including header unpin reorder-to-fill), and commit pinning/order via shared helper                    |
| `useSetColumnSizing`            | `columnsStore` | `columnsStore` | Set column width map, recompute pinned offsets, and persist; the default for any completed resize, so callers never pair it with a sync          |
| `useSetColumnSizingWithoutSync` | `columnsStore` | `columnsStore` | The same store write with the cookie write omitted — for `useColumnDragSession`'s per-frame drag updates (the pointer half of `useColumnResize`) |
| `useSetColumnSorting`           | `columnsStore` | `columnsStore` | Toggle/set sort for a column                                                                                                                     |
| `useSetColumnVisibility`        | `columnsStore` | `columnsStore` | Show/hide a single column directly (quick-access affordance, e.g. the header actions menu) and commit via shared helper                          |
| `useSyncColumnsSizing`          | `columnsStore` | `columnsStore` | Recalculate sizing after layout shift                                                                                                            |

Direct mutation actions (`useSetColumnSorting`, `useSetColumnPinning`,
`useSetColumnVisibility`) also bump
`metaStore.drawersSyncNonce` after successful commits. `TableDrawersSection`
uses this nonce in provider keys to remount drawer-local stores and keep panel
state aligned with source-of-truth column state.

## Shared Batch Utilities

The two batch settings hooks now share two focused pure helpers instead of each inlining their derived-view and persistence-array construction.

| Utility                            | Location                  | Purpose                                                                                       |
| ---------------------------------- | ------------------------- | --------------------------------------------------------------------------------------------- |
| `deriveColumnViewState`            | `components/Table/utils/` | Compose `normalizedColumns` with `getPinnedDerivedColumnsState()` output                      |
| `buildPersistencePayload`          | `columns/actions/utils/`  | Build the persistence entry array for batch settings updates                                  |
| `getColumnSettingsNextStatePatch`  | `components/Table/utils/` | Build the persisted meta patch after applying column settings                                 |
| `getHasQueryChanged`               | `components/Table/utils/` | Compare current vs next filters/sorting to decide whether query revalidation is needed        |
| `getIsTableSettingsOpen`           | `components/Table/utils/` | Restore the table-settings drawer when column settings borrowed its open state                |
| `resolveBatchColumnSettingsUpdate` | `columns/actions/utils/`  | Compose the next per-column batch update from shared sort/filter/size/pin resolvers           |
| `resolveBatchTableSettingsUpdate`  | `columns/actions/utils/`  | Compose the next table-wide settings update from incoming settings plus derived slices        |
| `writeColumnSizing`                | `columns/actions/utils/`  | Write one column's width to the store and recompute pinned offsets                            |
| `buildColumnSizingCookieEntry`     | `columns/actions/utils/`  | Pure: build the `columnSizing` cookie entry from the stored widths (the loader reads it back) |

## How Actions Share Logic

**An action never calls another action.** `actions/` is the public API of this
context: each hook is an executable action, and every one of them is exported
from `actions/index.ts`. Anything only used _inside_ that layer lives beside it
instead — `actions/utils/` for pure helpers, `actions/hooks/` for shared hooks —
and never appears in the barrel.

Reusable logic is shared through those helpers, which take the stores (and any
collaborator, like `persistTableState`) **as arguments** rather than reaching for
context themselves. `commitResolvedPinningState` is the reference example; the
three sizing actions follow it:

| Action                          | Composition                                          |
| ------------------------------- | ---------------------------------------------------- |
| `useSetColumnSizing`            | `writeColumnSizing` + `usePersistColumnSizingAction` |
| `useSetColumnSizingWithoutSync` | `writeColumnSizing`                                  |
| `useSyncColumnsSizing`          | `usePersistColumnSizingAction`                       |

Each grabs its stores from context once and delegates; none of them imports
another action. That is what keeps `useSetColumnSizing` a single call for its
consumers without stacking actions on top of one another.

`usePersistTableStateAction` and `usePersistColumnSizingAction`
(`actions/hooks/`) are the shared-hook cases: actions inside this context need
them, nothing outside `actions/` does. `usePersistColumnSizingAction` reads the
store and submits the current widths through `TablePersistenceContext`, so the
three sizing actions compose it the same way six column actions compose
`usePersistTableStateAction`. `usePersistTableStateAction` previously sat in
`Table/hooks/`, which forced every action to import the hooks barrel and closed
an `actions → hooks → actions` import cycle. Nothing under `contexts/` imports
`Table/hooks/` now, so the dependency runs one way only and the cycle is
structurally impossible rather than merely avoided.

### Persistence — the cookie is the only channel

Every persisted slice (`columnSizing`, `columnOrder`, `columnPinning`,
`columnVisibility`, `sorting`, `columnFilters`, and the drawer's UI state) is
written to a **cookie** and to nothing else:

| Written by                     | Writes                     | Read back by                                         |
| ------------------------------ | -------------------------- | ---------------------------------------------------- |
| `usePersistTableStateAction`   | cookie (via server action) | the loader — `readTableLoaderStateFromRequest` (SSR) |
| `usePersistColumnSizingAction` | cookie (via server action) | the loader — same                                    |
| `usePersistTableUiFlagsAction` | cookie (via server action) | the loader — `readPersistedUiFlagsFromCookie`        |

All three submit through `TablePersistenceContext`, which only `TableLayout`
provides. A stack with no layout above it has nothing to read the cookie back,
so the actions apply the change to the stores and submit nothing.

**Why one channel, not two.** The cookie is the only thing SSR can read, and both
stores seed exclusively from what the loader passes down. So the server's markup
and the client's first render are guaranteed to agree — a hydration mismatch is
not merely avoided, it is unrepresentable.

A second, client-only channel (sessionStorage) cannot be SSR'd by definition, so
whatever it holds can only be applied _after_ the server's markup has painted.
That is a layout shift by construction, and it was not hypothetical: the table
used to read `columnSizing` and the drawer flags from sessionStorage and prefer
them (`sessionState.columnSizing ?? columnSizing`), so any drift between the
channels both **reverted** the user's change on reload and **shifted** the
columns after the skeleton had already painted. Tab-scoped layout state and a
shift-free first paint are mutually exclusive; this table chooses the latter.

The consequence to accept: tables are **not** isolated per tab — two tabs share
one cookie, and the last write wins.

`PersistedUiState` therefore carries the _whole_ drawer state: open/pinned
reserves the drawer's width, and the selected tab and expanded filters decide
what is painted inside it. Anything omitted could not be SSR'd.

Nothing remains in sessionStorage — `grep -rn sessionStorage packages/ apps/
--include='*.ts' --include='*.tsx'` finds no executable use, and
`usePersistTableStateAction.hook.test.ts` asserts the cookie is the only write.
The skeleton's cached rows were the last candidate for a second channel, and
they are not layout: SSR paints blank placeholders either way. Adding one back
means building the reader, not reusing one ([ADR-061](../../../../../../../docs/decisions/ADR-061-grouping-config-in-url-expansion-in-store.md)).

### usePersistTableStateAction

Persists column-oriented table state slices by submitting the cookie update
through a React Router server action (Set-Cookie).

```mermaid
graph TD
  Action["persistTableState(entries)"] --> Serialize["serializeStateSlice per entry"]
  Serialize --> Check{"any entry too large?"}
  Check -->|Yes| Warn["notify warning + abort"]
  Check -->|No| Submit["fetcher.submit({ entries, currentUrl })"]
  Submit --> Route["POST /_action/persist-cookie"]
  Route --> Cookie["Set-Cookie response header"]
  Route --> Decision{"search params changed?"}
  Decision -->|Yes| Redirect["redirect(url) and route revalidation"]
  Decision -->|No| NoRedirect["204 response without revalidation"]
```

Supports both single entries and batch submissions, and an object
`{ entries, cookieEntries?, isSilent?, searchStep? }`. `isSilent` leaves out the success message
for a change whose result the reader already sees where they made it; the message for
a state too large to save is always shown. Each entry specifies:

- `persistenceKey` — cookie name namespace
- `slice` — which state slice (columnFilters, sorting, etc.)
- `valueSlice` — the data to persist
- `searchParamKey/Value` — optional URL search param sync
- Revalidation happens only when persisted `searchParamKey/Value` produce an
  effective URL search-param change; otherwise the action returns `204` and
  only cookie persistence occurs.
- Oversized entries block the entire apply flow before URL sync or cookie persistence to avoid partial restored state
- No-op when `persistenceKey` is empty
- With `searchStep`, for text typed into a quick filter and sent with `isSilent`, the
  loader runs even when the URL ends up unchanged, because the rows are marked as
  loading. `'add'` submits through `tableSearch` and adds a history step, `'replace'`
  submits through `tableSearchChange` and replaces it. While the address is still
  the one the search started from, `tableSearchChange` adds instead, or it would
  overwrite the unfiltered list. It reads `globalThis.location`, because
  `useLocation` keeps the old address until the rows are in

## Columns Selectors

| Hook                          | Returns                         | Description                                                                        |
| ----------------------------- | ------------------------------- | ---------------------------------------------------------------------------------- |
| `useGetColumns`               | `ColumnDef[]`                   | Raw column definitions                                                             |
| `useGetColumnFilter`          | `ColumnFilter \| undefined`     | One column's filter by key (granular)                                              |
| `useGetColumnFilters`         | `ColumnFilters`                 | All active column filters                                                          |
| `useGetColumnOrder`           | `ColumnOrderState`              | Column order array                                                                 |
| `useGetColumnPinning`         | `ColumnPinningState`            | Pinning state `{ left, right }`                                                    |
| `useGetColumnSizing`          | `ColumnSizingState`             | Column width map (whole map)                                                       |
| `useGetColumnWidth`           | `number \| undefined`           | One column's width by key (granular)                                               |
| `useGetColumnVisibility`      | `Set<string>`                   | Set of hidden column keys                                                          |
| `useGetColumnsSorting`        | `SortingState[]`                | Active sorting entries                                                             |
| `useGetDeclaredColumn`        | `TableColumn \| undefined`      | One column as the consumer declared it, by key — the list no derivation narrows    |
| `useGetColumnSortPlace`       | `{ count, place }`              | One column's place in the sort, or nothing while fewer than two columns are sorted |
| `useGetNormalizedColumn`      | `NormalizedColumn`              | Single enriched column by key, from the list the grid paints                       |
| `useGetPinnedColumnPartition` | `PinnedColumnPartitionState`    | Pre-split left/center/right columns                                                |
| `useGetPinnedColumnOffsets`   | `PinnedColumnOffsetsState`      | Sticky offsets, whole map                                                          |
| `useGetPinnedColumnInfo`      | `PinnedColumnInfo \| undefined` | One column's pinned entry by key (granular)                                        |

## Meta Actions

Persisted meta UI fields are mutation-owned: each action that changes drawer UI
state submits the update through `usePersistTableUiFlagsAction()` (which POSTs to
the `/_action/persist-cookie` server action for the `Set-Cookie`) before
committing its `metaStore.set(...)` patch. This keeps the cookie aligned without
a subscription effect in the provider.

| Hook                                   | Writes To   | Description                                                                 |
| -------------------------------------- | ----------- | --------------------------------------------------------------------------- |
| `useSetTableColumnSelectedKey`         | `metaStore` | Set which column is selected                                                |
| `useSetTableDrawersOpenState`          | `metaStore` | Set both drawer open states, capture restore snapshot, and persist UI state |
| `useSetTableSettingsExpandedFilters`   | `metaStore` | Persist expanded filter items in table settings                             |
| `useSetTableSettingsSelectedTab`       | `metaStore` | Persist selected table settings tab                                         |
| `useSetTableIsColumnSettingsPinned`    | `metaStore` | Persist column settings pinned state                                        |
| `useSetTableIsTableSettingsOpen`       | `metaStore` | Persist table settings open state                                           |
| `useSetTableIsTableSettingsPinned`     | `metaStore` | Persist table settings pinned state                                         |
| `useSetTableColumnSettingsSelectedTab` | `metaStore` | Persist selected column-settings tab                                        |
| `useToogleTableIsColumnSettingsOpen`   | `metaStore` | Toggle column settings drawer and persist derived open state                |
| `useToogleTableIsTableSettingsOpen`    | `metaStore` | Toggle table settings drawer and persist derived open state                 |

## Meta Selectors

| Hook                                 | Returns                                                                | Description                         |
| ------------------------------------ | ---------------------------------------------------------------------- | ----------------------------------- |
| `useGetTableAdditionalMetadata`      | `Record<string, TableMetadataValue \| null \| undefined> \| undefined` | Optional custom metadata map        |
| `useGetTableColumnSelectedKey`       | `string \| null`                                                       | Currently selected column key       |
| `useGetTableDensity`                 | `TableDensity`                                                         | Resolved body density level         |
| `useGetTableHasColumnLines`          | `boolean`                                                              | Whether column lines are drawn      |
| `useGetTableHeaderDensity`           | `TableDensity`                                                         | Resolved header density level       |
| `useGetTableHeaderRowHeight`         | `number`                                                               | Resolved header row height          |
| `useGetTableDrawersSyncNonce`        | `number`                                                               | Drawer remount nonce for panel sync |
| `useGetTableEnablePrefetch`          | `boolean`                                                              | Whether prefetch buffer is active   |
| `useGetTableInitialPageSize`         | `number`                                                               | Initial page row count              |
| `useGetTableIsBordered`              | `boolean`                                                              | Whether borders are shown           |
| `useGetTableIsColumnSettingsOpen`    | `boolean`                                                              | Column settings drawer state        |
| `useGetTableIsTableSettingsPinned`   | `boolean`                                                              | Table settings pinned state         |
| `useGetTableIsRounded`               | `boolean`                                                              | Whether the table card is rounded   |
| `useGetTableIsStriped`               | `boolean`                                                              | Whether rows are striped            |
| `useGetTableIsTableSettingsOpen`     | `boolean`                                                              | Table settings drawer state         |
| `useGetTableLoadMorePageSize`        | `number`                                                               | Subsequent page row count           |
| `useGetTableOverscan`                | `number`                                                               | Virtual scroll overscan count       |
| `useGetTablePersistenceKey`          | `string`                                                               | Persistence key for URL/cookie sync |
| `useGetTablePlaceholderRowCount`     | `number`                                                               | Skeleton row count                  |
| `useGetTableRowHeight`               | `number`                                                               | Resolved body row height in px      |
| `useGetTableSchemaName`              | `string \| undefined`                                                  | Optional schema name                |
| `useGetTableSettingsExpandedFilters` | `string[]`                                                             | Persisted expanded filter keys      |
| `useGetTableSettingsSelectedTab`     | `string`                                                               | Persisted table settings tab key    |
| `useGetTableTableName`               | `string \| undefined`                                                  | Optional table name                 |
| `useGetTableThreshold`               | `number`                                                               | Fetch-more scroll threshold         |
| `useGetTableTitlePlural`             | `string`                                                               | Plural table display title          |
| `useGetTableTitleSingular`           | `string`                                                               | Singular table display title        |
