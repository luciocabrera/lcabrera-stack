# ColumnSettingsDrawer Architecture

## File Structure

```
ColumnSettingsDrawer/
├── index.ts                              → Barrel export: ColumnSettingsDrawer
├── ColumnSettingsDrawer.component.tsx     → Root: SidePanel composing header/body/footer (zero-prop; reads columnKey from ColumnDrawerContext)
├── ColumnSettingsDrawer.test.tsx          → Integration tests for conditional tabs and drawer actions
│
├── ColumnSettingsDrawerHeader/           → Column label + pin/close toolbar
│   ├── ColumnSettingsDrawerHeader.component.tsx
│   └── ColumnSettingsDrawerHeader.test.tsx
│
├── ColumnSettingsDrawerBody/             → Capability-driven tabbed sections container
│   ├── ColumnSettingsDrawerBody.component.tsx
│   └── ColumnSettingsDrawerBody.test.tsx
│
├── ColumnSettingsDrawerFooter/           → Accept/Cancel buttons
│   ├── ColumnSettingsDrawerFooter.component.tsx
│   └── ColumnSettingsDrawerFooter.test.tsx
│
├── hooks/                                → Handlers shared across the drawer shell
│   ├── useCancelColumnSettings.hook.ts    → Busy-guarded reset-from-table + close-unless-pinned
│   └── useCloseColumnSettings.hook.ts     → Busy-guarded reset-from-table + close, pinned or not
│
├── ColumnDrawerContext/                   → Store-based context for drawer state
│   ├── ColumnDrawerContext.context.ts     → createContext
│   ├── ColumnDrawerContext.provider.tsx   → Provider: reads table state, creates store
│   ├── ColumnDrawerContext.types.ts       → ColumnDrawerState, ProviderProps, ContextValue
│   ├── useColumnDrawerContextValue.hook.ts → use(ColumnDrawerContext)
│   ├── useColumnsStore.hook.ts            → useSyncExternalStore + selector
│   │
│   ├── actions/                           → 9 action hooks (set/reset/clear)
│   │   ├── useBatchSetColumnDrawerSettings  → Push all drawer state to table
│   │   ├── useClearAllColumnDrawerSettings  → Clear all fields (optionally close drawer)
│   │   ├── useResetAllColumnDrawerSettings  → Reset all from table (optionally close drawer)
│   │   ├── useResetColumnFilter             → Reset filter from table
│   │   ├── useResetColumnPinning            → Reset pinning from table
│   │   ├── useResetColumnSorting            → Reset sorting from table
│   │   ├── useSetColumnFilter               → Set filter value
│   │   ├── useSetColumnPinning              → Set pinning side
│   │   ├── useSetColumnSorting              → Set sort direction
│   │   └── useSetDraftColumnSizing          → Stage width in the drawer draft
│   │
│   ├── selectors/                         → 3 selector hooks (read drawer state)
│   │   ├── useGetColumnFilter
│   │   ├── useGetColumnPinning
│   │   └── useGetColumnSorting
│   │
│   └── utils/
│       ├── getInitialColumnsState.util.ts → Build initial state shape
│       └── getTableColumnDrawerState.util.ts → Map table snapshot to drawer state
│
├── GeneralSection/                        → Column width presets + clear/reset all
│   ├── GeneralSection.component.tsx       → Thin shell: Header + Body + Footer delegates
│   ├── GeneralSection.types.ts
│   ├── index.ts
│   ├── GeneralSectionHeader/              → Width preset toggles (self-connected)
│   ├── GeneralSectionBody/                → Preset guidance InfoBox
│   ├── GeneralSectionFooter/              → Clear/reset-all actions (self-connected)
│   └── utils/                             → resolvePresetColumnWidth
│
├── FilterSection/                         → Column filter input
│   ├── FilterSection.component.tsx
│   ├── FilterSection.types.ts
│   ├── FilterSection.stylex.ts
│   ├── index.ts
│   └── FilterSectionToolbar/             → Clear/reset filter (toolbar + footer variants)
│
├── SortingSection/                        → Sort direction toggle (asc/desc)
│   ├── SortingSection.component.tsx
│   ├── SortingSection.types.ts
│   ├── SortingSection.stylex.ts
│   ├── index.ts
│   └── SortingSectionToolbar/            → Clear/reset sorting (toolbar + footer variants)
│
├── PinningSection/                        → Pin left/right toggle
│   ├── PinningSection.component.tsx
│   ├── PinningSection.types.ts
│   ├── PinningSection.stylex.ts
│   ├── index.ts
│   └── PinningSectionToolbar/            → Clear/reset pinning (toolbar + footer variants)
│
└── DetailsSection/                        → Read-only column metadata display
    ├── DetailsSection.component.tsx
    ├── DetailsSection.types.ts
    ├── DetailsSection.stylex.ts
    ├── index.ts
    └── utils/
        └── getBadgeStyle.util.ts          → Yes/No/None badge color mapping
```

## Dependencies

```mermaid
graph LR
  CSD["ColumnSettingsDrawer"] --> SidePanel
  CSD --> CSDHeader["ColumnSettingsDrawerHeader"]
  CSD --> CSDBody["ColumnSettingsDrawerBody"]
  CSD --> CSDFooter["ColumnSettingsDrawerFooter"]
  CSD --> CloseHook["useCloseColumnSettings"]

  CSDHeader --> SidePanelHeaderToolbar
  CSDHeader --> CloseHook
  CSDHeader --> TableConfigContext

  CSDBody --> Tabs
  CSDBody --> TableConfigContext

  CSDFooter --> ActionButtons
  CSDFooter --> CancelHook["useCancelColumnSettings"]
  CSDFooter --> ColumnDrawerContext

  CancelHook --> ColumnDrawerContext
  CancelHook --> TableConfigContext
  CloseHook --> ColumnDrawerContext
  CloseHook --> TableConfigContext

  ColumnDrawerContext --> useStore["useStore (custom hook)"]
  ColumnDrawerContext --> TableConfigContext

  GeneralSection --> ColumnDrawerContext
  FilterSection --> ColumnDrawerContext
  FilterSection --> FilterInputs["Table/filters/FilterInputs"]
  SortingSection --> ColumnDrawerContext
  PinningSection --> ColumnDrawerContext
  DetailsSection --> TableConfigContext
```

## Render Flow

```mermaid
graph TD
  A["ColumnSettingsDrawer renders SidePanel"] --> O["ColumnSettingsDrawerHeader: column label + pin/close toolbar"]
  A --> P["ColumnSettingsDrawerBody: Tabs component"]
  A --> Q["ColumnSettingsDrawerFooter: Accept + Cancel buttons"]

  O --> W{Toggle pin?}
  W -- Yes --> X["set isColumnSettingsPinned"]
  O --> T2{Toolbar close?}
  T2 -- Yes --> U

  P --> B[Read column config from TableConfigContext]
  B --> RC["resolveColumnCapabilities(column)"]
  RC --> C[Determine conditional tabs]
  C --> D{isFilterable + dataType?}
  D -- Yes --> E[Include Filter tab]
  D -- No --> F[Skip Filter tab]
  C --> G{isSortable?}
  G -- Yes --> H[Include Sorting tab]
  G -- No --> I[Skip Sorting tab]
  C --> J{not isStatic?}
  J -- Yes --> K[Include Pinning tab]
  J -- No --> L[Skip Pinning tab]

  E --> M["Build tabs array"]
  F --> M
  H --> M
  I --> M
  K --> M
  L --> M

  Q --> R{Accept?}
  R -- Yes --> S["batchSetColumnDrawerSettings() — drawer stays open"]
  Q --> T{Cancel?}
  T -- Yes --> U["useCancelColumnSettings: resetAllColumnDrawerSettings(!isPinned)"]
  A --> T3{Panel close?}
  T3 -- Yes --> U3["useCloseColumnSettings: resetAllColumnDrawerSettings(true)"]
```

## State Management: ColumnDrawerContext

Store-based context pattern using `useStore` + `useSyncExternalStore` with
9 action hooks and 3 selector hooks.

See [ColumnDrawerContext/ARCHITECTURE.md](ColumnDrawerContext/ARCHITECTURE.md) for full details.

**Key flows**:

- **Accept**: `useBatchSetColumnDrawerSettings` reads all drawer state and pushes it to
  `TableConfigContext` via `useBatchSetColumnSettings`
- **Close**: `hooks/useCloseColumnSettings` (the header toolbar close and the
  panel's own `onClose`) reads table state back and closes, pinned or not. The
  pin stays saved. `useReturnSettingsFocus` in `TableDrawersSection` gives the
  focus back to the column's actions button, or to the settings button where that
  one cannot take it, whichever way the panel closed
- **Cancel**: `hooks/useCancelColumnSettings` (the footer Cancel button) calls
  `useResetAllColumnDrawerSettings(!isPinned)` — it reads current table state
  back into the drawer store and, when unpinned, closes the drawer while
  restoring table-settings visibility from
  `wasTableSettingsOpenBeforeColumnSettings` snapshot in `metaStore`; the
  whole flow no-ops while busy

## Tab Sections

All sections follow a consistent pattern: they use SidePanel sub-components for layout,
read/write state through ColumnDrawerContext actions and selectors, and use shared
`drawerSection.stylex` tokens for styling.

Every tab condition below is a capability read through `resolveColumnCapabilities`
(`Table/utils/`), never a direct test of the optional flag. `SortingSection` and
`PinningSection` resolve the same capability again for themselves, and pass it to
`deriveToggleCommandState` as the command's availability — so a section that is
somehow rendered for a column lacking the capability disables its commands rather
than offering an edit the table will refuse.

| Section          | Tab Condition              | Features                                                  |
| ---------------- | -------------------------- | --------------------------------------------------------- |
| `GeneralSection` | Always shown               | Width presets (min/max/default), clear/reset all settings |
| `FilterSection`  | `isFilterable && dataType` | FilterInputs component, clear/reset filter                |
| `SortingSection` | `isSortable`               | Asc/desc toggle, clear/reset sorting                      |
| `PinningSection` | `!isStatic`                | Pin left/right toggle, clear/reset pinning                |
| `DetailsSection` | Always shown               | Read-only metadata display (label, key, dataType, etc.)   |

### Section Toolbar Pattern

Filter, Sorting, and Pinning sections each have a `*SectionToolbar` sub-component
that renders in two variants controlled by a `variant` prop:

| Variant     | Placement              | Button Style            | Shows Labels?  |
| ----------- | ---------------------- | ----------------------- | -------------- |
| `'toolbar'` | SidePanelSectionHeader | `ghost`, `mini`, `auto` | No (icon only) |
| `'footer'`  | Below the section      | `outline`, `sm`, `full` | Yes            |

Each toolbar provides **Clear** (set to undefined) and **Reset** (restore from table state) actions.

## Consumers

Used in `TableDrawersSection` which wraps it with `ColumnDrawerProvider`:

```
<ColumnDrawerProvider>
  <ColumnSettingsDrawer />
</ColumnDrawerProvider>
```
