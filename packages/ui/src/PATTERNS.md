# Component Patterns & Conventions

Established patterns used across this codebase. Follow these when creating or modifying components to ensure consistency.

---

## File & Folder Naming

Every component lives in its own folder named after the component (PascalCase):

```
ComponentName/
├── index.ts                          → barrel export only
├── ComponentName.component.tsx       → React component
├── ComponentName.types.ts            → Props and local types
└── ComponentName.stylex.ts           → StyleX styles (if needed)
```

Do not add an `ARCHITECTURE.md` because the folder is new. That file is for a
**system** whose wiring is not visible from one file (Table, Form) — see
[ADR-088](../../../docs/decisions/ADR-088-keep-living-architecture-docs-on-systems-not-on-every-folder.md).
The inventory row is how a leaf component is catalogued.

Subcomponents follow the same pattern nested inside the parent folder:

```
ParentComponent/
├── SubComponent/
│   ├── index.ts
│   ├── SubComponent.component.tsx
│   ├── SubComponent.types.ts
│   └── SubComponent.stylex.ts
```

**Rules:**

- `index.ts` only re-exports — never contains logic
- Types live in `.types.ts`, never inline in the component file
- Stylex styles live in `.stylex.ts`, never inline in the component file
- Utilities live in `utils/` subdirectory with `.util.ts` suffix
- Barrels export what is **actually consumed externally** — the component always, its Props type only when an external consumer imports it (ADR-007: remove unused re-exports; fallow flags them). Internal consumers of a Props type import it directly from the `.types.ts` file.
- Private delegates (subcomponents/utils only consumed inside their parent module) are imported via direct file paths and need no `index.ts` at all — do not add barrels nobody imports through (ADR-007 rule 3 bans deep `utils/` implementation barrels).

---

## StyleX Composition Pattern

Styles are always applied with `stylex.props()` and composed left-to-right (later wins):

```tsx
// ✅ Correct — base → variant → conditional
{...stylex.props(
  styles.base,
  styles.size[size],
  styles.color[color],
  isActive && styles.active,
  customStylex,           // consumer override always last
)}
```

```tsx
// ❌ Wrong — inline styles, className string building
style={{ padding: '8px' }}
className={`button ${isActive ? 'active' : ''}`}
```

**Consumer overrides:** When a component accepts a `customStylex?: StyleXStyles` prop, it must always be the **last** argument to `stylex.props()` so it wins over all defaults.

**Overriding a property that already has pseudo-states — the trap.** StyleX merges
by **property key**, and a value-level conditional compiles to a _single_ key
holding every one of its class names. So a later flat value replaces the whole
thing, pseudo-states included:

```ts
// recipe
backgroundColor: { default: fill, ':hover': lift }

// consumer, applied after — this removes the hover too, not just the resting fill
backgroundColor: accent
```

That is often exactly what you want (a selected card should stop reacting to
hover). When it is not, restate the base value alongside the new state — there is
no way to add one state in isolation, because StyleX 0.19 removed selector
nesting:

```ts
// ✅ keeps the resting border AND adds the focus accent
borderColor: { default: colors.borderPrimary, ':focus-visible': colors.brandPrimaryCardText }

// ❌ silently drops the resting border
borderColor: { ':focus-visible': colors.brandPrimaryCardText }
```

**Composing a shared surface recipe:** merge it inside the `*.stylex.ts`, not at
the call site, so component files stay free of design-system imports:

```ts
export const styles = {
  ...localStyles,
  item: { ...surfaceStyles.interactiveCard, ...localStyles.item },
};
```

**Known exception — React Router `NavLink`:** React Router's `NavLink` requires a `className` render-function to expose `isActive`. Use `stylex.props(...).className` inside it — never pass raw class strings:

```tsx
// ✅ Correct — stylex.props() is still the source of truth
<RouterNavLink
  className={({ isActive }) =>
    stylex.props(styles.link, isActive && styles.linkActive).className ?? ''
  }
/>

// ❌ Wrong — raw string bypasses StyleX entirely
className={({ isActive }) => isActive ? 'active' : 'inactive'}
```

**Shared tokens over local values:** Always reach for a design token before writing a raw value:

```tsx
// ✅
padding: spacing.md;

// ❌
padding: '16px';
```

**A theme variable group stays unset.** When an application should be able to
restyle a component through `stylex.createTheme`, give it a `defineVars` group
in `design-system/tokens/` whose every default is `initial`, and read each
variable as `var(--variable, <the component's own value>)`. The fallback is then
resolved where the property is drawn, so a colour token in it follows a colour
theme applied below `:root`. Build the fallback as a template literal around the
variable's name, `${vars.color.slice(0, -1)}, ${colors.brandSecondary})`.
`stickyHeaderBandVars` and `scrollProgressVars` follow this
([ADR-183](../../../docs/decisions/ADR-183-a-sticky-header-band-variable-stays-unset-until-a-theme-sets-it.md)).

---

## Interactive Component Pattern (Button / NavLink)

All interactive elements (buttons, links, toolbar items) use the shared recipes from `commons.stylex.ts`:

```ts
// In ComponentName.stylex.ts
import {
  baseInteractiveStyles,
  colorVariants,
  rippleBase,
  sizeVariants,
} from '#ui/design-system/tokens/commons.stylex';

export const componentStyles = {
  base: {
    ...baseInteractiveStyles.element,
    ...rippleBase.ripple,
    // local overrides only (e.g. `width: '100%'` lives here, not in a shared recipe)
  },
  color: colorVariants,
  size: sizeVariants,
};
```

Only an element with an icon and a wrapped label is a size container and collapses its label to the icon at 60px wide or less: add `baseInteractiveStyles.collapsible` to the element and `labelCollapsible` to the label when both are present, and nothing otherwise. A caller who renders the children without the label span (`hasLabelWrapper={false}`) leaves no label to collapse. Hiding the label in a container whose width the label sets would hide it for good. The collapsed label is clipped, not `display: none`, so it stays the accessible name.

Then in the component, apply in order:

```tsx
{...stylex.props(
  componentStyles.base,
  componentStyles.size[size],
  componentStyles.color[color],
  isActive && componentStyles.active,
)}
```

Text a sighted reader never sees composes `accessibility.visuallyHidden`. An element hidden only until it takes focus, such as a skip link, composes `accessibility.visuallyHiddenUntilFocused` first and adds only its position and its revealed look after it (`AppShell`'s skip link).

---

## Drawer Section Pattern

All Table settings drawer sections follow the same structural hierarchy using `SidePanel` sub-components and `drawerSectionStyles` tokens:

```tsx
// Every drawer section looks like this
<SidePanelSection>
  <SidePanelSectionHeader
    title='Section Title'
    toolbar={<ActionButtons />} // mini ghost buttons
  />
  <SidePanelSectionMain>{/* section content */}</SidePanelSectionMain>
</SidePanelSection>
```

And the section's own stylex file delegates to `drawerSectionStyles`:

```ts
// SomeSection.stylex.ts
import { drawerSectionStyles } from '#ui/design-system/tokens/drawerSection.stylex';

export const styles = {
  container: drawerSectionStyles.container,
  list: drawerSectionStyles.list,
  // ...only override what differs locally
};
```

**Toolbar vs footer dual-variant pattern:** Action buttons that appear in both the section header (compact) and below content (full-width) use a `variant` prop:

```tsx
type SomeSectionToolbarProps = {
  variant?: 'toolbar' | 'footer';
};
```

| Variant     | Placement                        | Button props                    | Labels?        |
| ----------- | -------------------------------- | ------------------------------- | -------------- |
| `'toolbar'` | `SidePanelSectionHeader toolbar` | `ghost`, `mini`, `width='auto'` | No (icon only) |
| `'footer'`  | Below section content            | `outline`, `sm`, `width='full'` | Yes            |

---

## Filter Component Pattern

All column filter components are **fully controlled** and return a `ColumnFilter` discriminated union:

```tsx
// Every filter component follows this contract
type FilterProps = {
  filter?: SpecificFilter; // current value (undefined = no filter)
  onChange: (filter?: SpecificFilter) => void; // undefined = clear filter
};
```

Filter UI inputs use `filterBaseStyles` from `filters.stylex.ts`:

```ts
import { filterBaseStyles } from '#ui/design-system/tokens/filters.stylex';

export const styles = {
  container: filterBaseStyles.container,
  input: filterBaseStyles.input,
};
```

---

## A Grouped Layout Is Derived, Never Stored

The layout a **grid** imposes rather than the consumer — the group-key hoist
([ADR-080](../../../docs/decisions/ADR-080-a-group-key-renders-in-its-own-column.md))
and the removal of every column the grouping neither keys nor measures
([ADR-096](../../../docs/decisions/ADR-096-the-grouping-decides-which-columns-the-grid-shows.md))
— is computed in the _derived_ view state and never written to the columns
store:

```ts
// ✅ one derivation point, inside the pass every re-render funnels through
getPinnedDerivedColumnsState({ …, groupingKeys });

// ❌ writing the hoist into the store's own order / pinning / visibility
columnsStore.set({ columnOrder: [...groupingKeys, ...columnOrder] });
```

**Why the store is the wrong home.** `columns`, `columnOrder`, `columnPinning`
and `columnVisibility` are what the user's layout is persisted from and what the
settings drawer offers. A hoist written there is a hoist that reaches the cookie
and comes back on the next load as an order the user never chose — and
ungrouping then has to _undo_ it, which means keeping a snapshot of the previous
layout, invalidating it on every edit made while grouped, and reconciling it when
the column set changes. Deriving keeps none of that: the layout was never
modified, so ungrouping restores it for free. The actions column is the
counterexample — it _is_ in the store, and pays exactly that cost by having to be
filtered back out of persisted pinning at every seam.

**Three rules follow, and each has a failure it prevents:**

1. **Rewrite `columnOrder`, `columnPinning.left` and `columnVisibility`
   together** (`withGroupedColumnLayout`). `getEffectiveColumns` filters by
   visibility, orders by `columnOrder`, then partitions by pinning — so a key
   hoisted in only one of them lands wherever the others left it, and a hidden
   key erases a level rather than merely hiding a column.
2. **Make the trigger a required argument of the derivation.** `groupingKeys` is
   required on `deriveColumnViewState`/`getPinnedDerivedColumnsState`, so every
   re-derivation site is a compile error until it says what is applied — a
   caller free to omit it silently drops the hoist on the next pin or hide.
3. **Lock a key in the settings list; do not remove it from it.** A group key is
   one of the consumer's own columns, so it stays listed and
   `createDraggableItems` makes it undraggable — with a flag of its own, never by
   borrowing `isStatic`, which would also freeze its width and strip its header
   menu. Filtering it out would take the row away in the one configuration where
   a user most wants to see which columns the grouping is holding.

**A surface that lists the columns reads the derivation, never a second
answer.** The settings drawer's Columns tab ticks, orders and counts its rows
from `resolveRenderedColumnKeys`, which runs the grid's own
`getPinnedDerivedColumnsState` over the drawer's draft and maps each painted key
back to the column it was derived from. Building the same answer a second way —
from `columnVisibility` and the declared order — is how the tab and the grid
came to disagree about which columns exist (ADR-096). A column the derivation
does not paint is still listed, unticked: rule 3 above, unchanged. That rule is about
**which columns exist**. A surface answering something about the column a
consumer declared — whether it can be filtered, what its label and data type are
— reads the declared column (`useGetDeclaredColumn`), because the narrower
painted list is not an answer to that question: the Filters tab keeps working on
a column the grouping neither keys nor measures.

**A gesture the derivation would undo is refused, not accepted.** The hoist
already guarantees no column can sit between two keys, so a drag could not break
anything — it would simply be undone on the next derivation, and a gesture that
visibly does nothing is worse than one that is refused. The same argument now
covers the whole list while grouping is applied: the order shown is derived for
its whole length, so a drag would persist a derivation as the consumer's own
column order.

## Column Capability Defaults

`TableColumn`'s capability flags — `isFilterable`, `isResizable`, `isSortable`,
`isStatic` — are **optional, and an omitted one is not a missing value**. Every
surface reads them through **`resolveColumnCapabilities`**
(`components/Table/utils/`), which materializes the defaults, and never tests the
flag directly:

```ts
// ✅ one resolver, defaults in one place
const { isResizable, isSortable, isStatic } = resolveColumnCapabilities(column);

// ❌ each of these re-derives a default at the point of use
column.isSortable !== false;
column.isStatic === true;
column.isStatic ?? false;
column.isFilterable && hasSomethingElse;
```

Reading the flag directly is how the same question ended up asked in several
spellings that did not agree with one another, with the defaults recorded only
in JSDoc — `git log` on `resolveColumnCapabilities.util.ts` reaches the PR that
retired them. Two consequences worth knowing:

- The resolver returns **effective** capabilities, so `isResizable` is already
  false for a static column — `isStatic` locks a column against every user
  modification, resizing included.
- A capability that is genuinely compounded with something that is _not_ a
  capability keeps its compound (`filterSettingsColumns` pairs `isStatic` with
  "has a custom `render`"); only the capability half goes through the resolver.

The resolver is also what feeds `deriveToggleCommandState`'s `isDisabled`, so a
command's availability and the gate that decides whether to render it come from
one derivation (`components/Table/commands/ARCHITECTURE.md`).

**One capability has a second gate, and it composes rather than replaces.**
Whether a column may be a **group key** is answered twice: `isGroupable` is the
consumer's declaration, and the database's catalogue decides what is actually
legal from the column's real Postgres type and its distinct-value statistics
(ADR-058), an answer that reaches the client on
`TableMetaState.groupingCapabilities` (ADR-063). Every surface that offers a
group key goes through **`resolveGroupKeyAvailability`**, which calls the
resolver above and then narrows it:

```ts
// ✅ one derivation, so the header menu and the drawer cannot disagree
const { isGroupable, refusal } = resolveGroupKeyAvailability({
  capability,
  column,
});

// ❌ the declared half only — this offers every column the endpoint will refuse
resolveColumnCapabilities(column).isGroupable;
```

Two rules go with it. An **absent** capability leaves the declared answer
standing — a route may group without shipping a map at all, so absence is
"nobody asked", not "refused". (An _aggregate_ menu reads absence the opposite
way, because an aggregate is only ever legal by the catalogue's say-so.) And the
gate is never complete: the row bound depends on the whole key combination,
statistics go stale, and grouping is URL state — so a refusal must also render,
which is the next section.

---

## A Refused Read Is Data, Not an Exception

An endpoint that **declines** a query returns a successful response carrying
`error: TableResponseError` — it does not reject (ADR-068). The table reads it
through `dataErrorSelector` (defaulted on `TableRouteView` to `response.error`),
seeds it into the data store, and the empty body says which of the two reasons it
is empty: the filters matched nothing, or the database said no.

```ts
// ✅ a refusal resolves, carrying its reason
catch (error) { return { data: [], error: toSerializableDbError(error), hasMore: false, total: 0 }; }

// ❌ rethrowing puts an expected outcome through the route error boundary,
//    which discards the page, the table state and the URL context
```

- **`fetchPage` must not reject on a refusal.** The boundary shows a sanitized
  sentence naming neither the column nor the reason, and takes the whole view
  down to say it.
- **A route with a custom `dataSelector` needs a custom `dataErrorSelector`
  too**, or its refusals are invisible again.
- **The message is the endpoint's, the heading is the table's.** Only the
  endpoint knows why; only the table knows the column's header label. Neither
  can write the other's half — see `Table/TableEmptyState/ARCHITECTURE.md`.

---

## Serializable Fetch Descriptors (Tool-Call Pattern)

Column filter-option fetching is described by **data, never functions** (ADR-009): functions silently die at the React Router loader boundary, and future pgAdmin-style columns are built at runtime from the DB. A `TableColumn` carries an optional `filterOptionsDescriptor`:

```ts
| { kind: 'static'; values: readonly string[];                       // client-side slicing, no network
    labels?: Readonly<Record<string, string>> }                     // display text per value (ADR-179)
| { kind: 'distinct'; transport: 'bff' | 'loader';                    // generic distinct endpoints
    params: { schemaName?: string; tableName: string; columnName: string } }
```

- **Server bakes the args** — loaders call `appendDistinctFilterDescriptors` (`src/routing/`) over the columns they have (constants today, introspection rows tomorrow); `createStaticFilterOptions` (`src/utils/filters/`) emits static descriptors inline.
- **Client owns the tools** — `resolveFilterOptionsDescriptor` (`src/utils/filters/`) dispatches on `kind` and returns the `{ onLoadMore, dataSelector, dataTotalSelector }` contract consumed by `useFetchFilterData`; HTTP + validation delegate to `@lcabrera/api` (`fetchDistinctValues`). Nothing below `SelectFilterInput` knows descriptors exist.
- Adding a descriptor kind = a new serializable variant + a new executor util + a dispatcher case — never a new function member on `TableColumn`.

---

## Table Route Loader Pattern

A table-backed route defines its `loader` by calling **`createTableRouteLoader`** (`src/routing/loaders/`) with config plus a `fetchPage` callback — it is the loader-side counterpart to the generic `persist-cookie.action`. The factory owns the boilerplate every such route repeated: read persisted state from URL + cookies, sanitize sorting, append the primary-key tiebreaker (ADR-008), optionally bake distinct filter descriptors onto the columns (`filterOptions`, ADR-009), and assemble the serializable `columnsState` / `metaState`.

```ts
export const loader = createTableRouteLoader<Row, RowResponse>({
  appId: APP_ID, columns: COLUMNS, persistenceKey: PERSISTENCE_KEY,
  schemaName: SCHEMA_NAME, tableName: TABLE_NAME, title: TITLE,
  filterOptions: { transport: 'loader' },       // omit to leave columns undecorated
  meta: {                                       // metaState extras + capabilities
    crud: CRUD, deleteActionPath: PATH,
    isKeysetEnabled: true, isServerFilterEnabled: true,  // ADR-063; absent = off
  },
  fetchPage: ({ effectiveSorting, filters, request }) => api.fetchPage({ ... }),
});
```

- **The route owns only the fetch.** `fetchPage` receives the sanitized `filters` and the `effectiveSorting` (tiebreaker appended) and returns its promise **unawaited** — the factory hands it back as `dataPromise` for Suspense streaming.
- **A page that is one Postgres table takes a `source`, not a `fetchPage` (ADR-144).** `@lcabrera/server`'s `createTablePageReader` returns a `source` — the first-page read, the grouping-capability read, the schema and table names, the capabilities it serves and the `pagePath` its `pageLoader` is mounted at. Pass `source` in place of `fetchPage`/`tableName`/`schemaName`; its capabilities land on `metaState` with the route's own `meta` winning, and its `pagePath` is what `TableRouteView` fetches every later page from. Connecting to a table is that setting, never a new view or wrapper.

```ts
export const loader = createTableRouteLoader<Row, RowResponse>({
  appId: APP_ID,
  columns: COLUMNS,
  persistenceKey: PERSISTENCE_KEY,
  title: TITLE,
  source: rowsReader.source, // from a .server module
});
```

- **The returned data-promise key is always `dataPromise`** — `TableRouteLoaderData<TData, TResponse>` (exported from the same file, derived from the factory) is the shape the view side reads. Do not rename it per route.

### The view side

The route component is **`TableRouteView`** (`src/components/TableRouteView/`) — the counterpart to the loader factory. It reads the loader data, wires load-more, defaults both selectors, and renders `TableLayout`:

```tsx
export const Orders = () => (
  <TableRouteView<Row, RowResponse>
    fetchPage={fetchOrdersPage} // a createPaginatedFetcher result
  />
);
```

- **Never re-derive the sort composition by hand.** The loader deliberately stores only the _user's_ sorting and appends the primary-key tiebreaker for the server query alone, so every load-more must reproduce it. `buildTablePageQuery` (`src/routing/shared/`) is that composition; `TableRouteView` calls it for you. A route that hand-rolls `sanitizeSorting` + `appendPrimaryKeySorting` in `onLoadMore` is one edit away from paginating incoherently.
- **A request-shaping capability is declared once, on the loader `meta` — never as a prop (ADR-063).** `isKeysetEnabled` / `isServerFilterEnabled` describe the endpoint, and **absent means off**: sending a `cursor` an endpoint ignores is noise; sending a `filter` it ignores appends unfiltered rows to a filtered table. The loader builds the first page and the view builds every page after it, so a flag either half must act on has to be somewhere both can read — a prop is invisible to the loader by construction. The test is mechanical: **if the loader or the load-more query would have to read it, it goes on `meta`.** A prop carries only what the component alone can supply (`fetchPage`, `actions`, the two selectors), and `fetchPage` may be left off when the loader's `source` declared a `pagePath`.
- **Escape hatch:** a route whose response is not `{ data, hasMore?, total? }`, or that needs its own JSX around the table, calls **`useTableRoutePage`** and renders `TableLayout` itself. The hook returns exactly the four props `TableLayout` needs.
- **The fetcher is a declaration, not a function you write.** `createPaginatedFetcher` (`@lcabrera/api/http`) takes the path, a response type guard and an optional base-URL strategy; the guard is required, because an unvalidated page is a cast that fails three layers away.

---

## Context + Store Pattern

State shared across a component tree is provided via React context backed by `useStore`:

```tsx
// 1. Create the store hook
const useMyStore = () => useStore<MyState>({/* initial state */});

// 2. Create the context
const MyContext = createContext<ReturnType<typeof useMyStore> | undefined>(
  undefined,
);

// 3. Create the provider
export const MyProvider = ({ children }: { children: ReactNode }) => {
  const store = useMyStore();
  return <MyContext value={store}>{children}</MyContext>;
};

// 4. Create typed selector hooks
export const useMyValue = () => {
  const store = use(MyContext);
  return useSyncExternalStore(store.subscribe, () => store.get()?.value);
};
```

Consumers **never** call `store.get()` directly in render — they always use selector hooks that subscribe via `useSyncExternalStore`.

### Store provider hydration

Every store provider hydrates the same way. Seed `useStore` from the first snapshot, then write a later snapshot with `syncStoreFromProps` in an effect whose dependency is the **incoming prop identity**. A `key` remount is not a substitute and is not mixed with a sync effect.

The effect must not depend on a derived object allocated during render. `TableConfigProvider` follows this: a new `columnsState` identity replaces the store; the same identity leaves in-flight writes alone. `TableDataProvider` receives exactly such an object, because `Table` builds `dataState` from the response on every render, so its effect depends on the snapshot's fields instead: the `data` array the response holds, `error`, the two loading flags and `totalRows`. A re-render with the same response leaves the pages loaded since in the store; a new response replaces them. When one provider owns several stores, each snapshot gets its own effect, matching `FormProvider` — a later `columnsState` does not reseed grouping or meta.

A store synced in an effect is one render behind its props. Where a consumer draws a controlled input from that state, hand it the current value through a context until the store has it, as `useGetTableData` does with `IncomingRowsContext`: a render with the previous value writes it into the input and loses the caret.

When a store also holds UI-owned fields (search term, toggled group paths, column order/pin/size/visibility on a transient layout, drawer chrome and `drawersSyncNonce`), the effect writes only the config subset and re-passes the current UI fields it just read (**Single-owner state**, below). `TableConfigProvider` re-reads the live columns and meta snapshots before overlaying a later prop, and when `isColumnLayoutTransient` is set it keeps the store's layout even if the incoming snapshot names empty order/pin/size/visibility.

`onFetchInitial` receives an `AbortSignal`. The mount effect aborts it on cleanup so a closed list cannot write that list's `dataStore` after a late resolve. Filter-options fetches write a table-scoped store keyed by column, so they complete even if the list unmounted — aborting them would skip the next open of the same column.

A module-level context cannot keep `TData`. Form, TableConfig, and TableData provide their snapshot through `ProvideStoreContext` instead of casting `as *ContextValue` at the call site.

---

## Derived columns from a grouped read

A grouped grid paints measures as ordinary `TableColumn` objects. `withAggregateColumns` is the one derived-column path: a token (`columnKey:fn`) when there is no axis, the emitted `alias` when there is one, with `axis.value` as the header (SQL NULL is empty). Do not add a second mapper, and do not grow `Table`'s public `columns` prop past `TableColumn[]`.

---

## Thin Shell + Self-Connected Delegates (Store Wiring Ownership)

Every store slice is read — and every action dispatched — **inside the component that actually renders it**, never in a parent that only forwards the values as props.

**The smell to eliminate:**

```tsx
// ❌ Parent reads state/actions only to drill them into a child
const conflictModal = useGetConflictModal();
const acceptPinConflict = useAcceptPinConflict();
...
<PinConflictModal
  columnLabel={conflictModal.columnLabel}
  isOpen={conflictModal.isOpen}
  onAccept={acceptPinConflict}
/>
```

```tsx
// ✅ Child is self-connected (zero props); parent is pure composition
export const PinConflictModal = () => {
  const { columnLabel, isOpen, side } = useGetConflictModal();
  const acceptPinConflict = useAcceptPinConflict();
  ...
};
```

**Rules:**

1. **Composite components are thin shells.** Split into private delegates mirroring `TableSettingsDrawer`: `XHeader` (title/counts + toolbar), `XBody` (content), a footer toolbar, `XModals` (pure composition of self-connected modals). The root forwards only presentation flags (`isBusy`) and native props.
2. **Props shrink to presentation flags.** If a child needs `useGetX` + `useAcceptX`/`useCancelX`, those hooks belong in the child. Delete the `.types.ts` when a delegate ends up with zero props.
3. **Shared presentational components stay pure.** A shared/public component (e.g. `PinSideModal`) must not be coupled to a feature store — give it a small store-connected wrapper delegate named for the domain (e.g. `ColumnOrderPinSideModal`) that acts as its local owner.
4. **Render-callback row content becomes a component** that consumes its own actions (e.g. `ColumnOrderItemContent`, `SortItemContent`) — this also removes inline-arrow handlers from JSX.
5. **Derivations needed by two or more delegates** are extracted to a shared `*.util.ts` (e.g. `filterSettingsColumns`) instead of being computed in the parent and drilled.
6. **Document ownership where the wiring is a system.** Split store ownership
   (delegate → selectors read → actions dispatched) belongs in that **system's**
   `ARCHITECTURE.md` (Table, VirtualSelect), not a new file per delegate. The
   `INVENTORY.md` row is worded "thin shell composing private delegates that own
   their store wiring".
7. **One context per domain, one provider per mount site; stores per concern.** A context split only pays off when the halves have different lifecycles/mount points (Table: config in `TableLayout`, data after Suspense in `Table`). When providers share a single mount point, do NOT stack them — use one context carrying multiple stores (`TableConfig`'s `columnsStore`/`groupingStore`/`metaStore`; `VirtualListContext`'s `listStore`/`dataStore`). Re-render isolation comes from the stores' `useSyncExternalStore` subscriptions, not from context boundaries. When a composite wraps a store-backed component, the composite's provider **composes** the inner-domain provider (`VirtualSelectProvider` renders `VirtualListProvider` around its children; the inner component exports a provider-less `<X>Content` composition) — the composite keeps its own context/meta store for its presentation metadata, mirrored from a grouped `metaState` prop via a sync effect (`TableDataProvider` precedent); shell-owned callbacks (e.g. dropdown toggle) go on the context value, dispatched through action hooks. Delegates read everything via selectors — zero props. Provider props are grouped as `<slice>State` objects (`columnsState`/`metaState`, `listState`/`metaState`), not loose keys. Canonical run: `VirtualSelect/contexts` composing `VirtualList/contexts`.
8. **Single-owner state.** Never pass the same value to two providers or mirror it into two stores — each piece of state has exactly one owning store. When one store carries fields written by different owners (`VirtualListState` = config mirror + list-owned UI state), enforce a **writer boundary**: the provider sync effect writes only the config subset and re-passes the current UI fields it read from the store, so a config re-sync never clobbers in-flight UI state (guard it with a regression test).
9. **Consumer-supplied configuration is a context, not a prop chain — and a value, not a store.** What a consuming app configures (`getNavigationItems`, `isAuthEnabled`, `logoutRoute`) reaches the delegate that renders it through `AppConfigContext`; `AppShell` and `AppNavigation` declare none of it. Rule 2 applies to app configuration exactly as it does to store state — a component that merely forwards a value should not name it. Because none of it changes after mount, the context carries a **plain value** with one-liner `use()` accessor hooks (`TableWrapperContext`'s shape), not a `useSyncExternalStore` store: there is nothing to subscribe to. The moment a field does start changing, it belongs in a store instead. The one exception is the content slots (`beforeContent`, `afterContent`, `navigationFooter`): an app may pass a new element after mount, and a store would gain nothing because the component that reads a slot renders it anyway. A new element does re-render every reader of the context, the navigation links included, which is why the README asks for each slot element to be built once. Canonical run: `contexts/AppConfigContext/` + `components/RootComponent/` ([ADR-053](../../../docs/decisions/ADR-053-package-owned-app-root-and-app-config-context.md)).

**Why:** beyond removing prop drilling, this is what makes the store-pattern's granular subscriptions pay off — a modal-state change re-renders only that modal, not the whole section.

Canonical examples: `Table/TableSettingsDrawer/` (shell), `Table/TableSettingsDrawer/ColumnOrderSection/` (full ownership table in its `ARCHITECTURE.md`), `VirtualSelect/` (composed provider + meta context, zero-prop delegates), and `AppNavigation/NavigationFooter/` (thin shell over two self-connected controls, one of them gated on app configuration).

---

## ARIA Roles Are Declared, Never Inherited (the Table grid)

Inside `components/Table/`, the structural elements write their roles
explicitly — `grid`, `rowgroup`, `row`, `columnheader`, `gridcell` — and none of
those attributes is redundant.

```tsx
const GridRowExample = () => (
  <tr aria-rowindex={2} role='row'>
    <td role='gridcell' tabIndex={-1}>
      value
    </td>
  </tr>
);
```

**Why, and why it looks wrong:** the Table's styling takes every structural
element out of the table formatting context — the populated `<tbody>` is
`display: grid`, rows and cells are `display: flex` — because the virtualization
arithmetic depends on it. A browser drops an element's implicit table role along
with its table `display`, so for those elements the attribute is the _only_
source of the semantics, not a duplicate of a native one
([ADR-062](../../../docs/decisions/ADR-062-grid-semantics-roving-focus-and-row-identity.md)).

**Add a role only where the implicit one is actually gone.** `<table>` keeps
`display: table`, and `<thead>` and the empty-state `<tbody>` set no `display` of
their own, so none of them needs one — the single exception is `role='grid'` on
the `<table>`, which is a deliberate _upgrade_ of `table` to its interactive
subclass. Declaring a role an element still has is the redundancy this pattern
is otherwise wrongly accused of.

The fact that makes the rest load-bearing lives in a `.stylex.ts` file, which no
static analyser reads — so Biome reports several of them as redundant or
misapplied, and its suggested fix (delete the role) silently returns the grid to
being a pile of generic containers. Those findings are argued and registered in
`docs/agents/public-package-suppressions.json`; do not "tidy" the roles away,
and if you ever restore native `display` values, remove the roles in the same
change.

### Test the role attribute, not the role query

```tsx
// ✅ fails when the attribute is deleted
expect(row.getAttribute('role')).toBe('row');

// ❌ passes with or without it — jsdom resolves <tr>'s IMPLICIT role
expect(screen.getAllByRole('row')[0]?.tagName).toBe('TR');
```

Testing Library resolves implicit roles, and the implicit roles it resolves are
exactly the ones the `display` overrides destroy in a real browser. A `getByRole`
query therefore returns the same element whether or not the attribute is there,
so a test written that way cannot fail for the reason it reports: the attribute
could be deleted and the whole suite would stay green.

The trap is per-element, which is what makes it easy to miss. `role='grid'` on
`<table>` and `role='gridcell'` on `<td>` **are** caught by a role query, because
neither is that element's implicit role; `role='rowgroup'`, `role='row'` and
`role='columnheader'` are not. Whenever you add a role, delete it again and
confirm a test fails before believing the test.

---

## Static or Virtual: Choosing a Table Layout

One `Table` component has two layouts, picked by `layout`
([ADR-146](../../../docs/decisions/ADR-146-build-application-ui-from-the-component-library.md) (b)).
Pick by what the reader does with the table, not by how many rows it has today.

| Use                                                                                        | Layout                             |
| ------------------------------------------------------------------------------------------ | ---------------------------------- |
| A handful of rows in a card or a page section: a summary, a comparison, a list with links  | `'static'`                         |
| Rows that grow without bound, load more on scroll, or that a reader sorts, filters or pins | `'virtual'` (the default)          |
| A table that fills a region of the page and scrolls inside it                              | `'virtual'`                        |
| The same, with rows of different heights, such as a row that opens a form                  | `'static'` with `shouldFillHeight` |
| A list the server pages that must show as cards when it is narrow                          | `'static'` with `compactLayout`    |

```tsx
// ✅ a short summary: every row, as tall as its rows, links on the normal tab order
<Table columns={columns} layout='static' response={rows} title='This week' />

// ❌ a virtual table squeezed into a card: it needs a height from its parent and
// brings a settings button and column menus nobody uses here
<Table columns={columns} response={rows} />
```

The static layout renders `role="table"`, never a grid: no roving tab stop, no
arrow-key navigation, no folding. Each `features` switch (`toolbar`, `settings`,
`columnMenu`, `resize`) defaults to on in the virtual layout and off in the
static one, so turn on only what the reader needs. `sortSign`, the sign on a sorted
header, is on in both. `details`, the tab of the settings with technical facts about the
table, is off in both. With the first four off, the table
mounts no filter, global-settings or notification provider, which is what keeps a
page of many small tables cheap. A tree of group rows renders flat in the static
layout, every row shown, because nothing there can fold it. If a reader needs to
fold groups, use the virtual layout.

`shouldFillHeight` gives a static table the height of its parent, so it scrolls
under its header like a virtual one. It still renders every row, so keep it to
the rows a reader looks through, not a data set that grows without bound. Its
scroll area is a Tab stop, which a table without the option does not have
([ADR-160](../../../docs/decisions/ADR-160-a-static-table-may-fill-its-parent-and-scroll-under-its-header.md)).

`isStriped` and `hasColumnLines` are on in both layouts. Turn both off for a
table that should show the lines between its rows only. Do not reach for a colour
token to do it: the lines between rows and between columns share one.

A static header label does not widen its column. When a column's cells are
narrower than its label, as in a column of tick boxes, set `shouldFitLabel` on it
rather than a pixel `minWidth` guessed from the label's length, which breaks in
the next language.

Columns sent from a loader cannot carry a `render` function, so a column whose
cells hold links is built in the component that renders the table. Set `align`
on it: a `render` cell gets no alignment from its `dataType`. It does get tabular
figures from a `number` or `currency` `dataType`, so declare that too.

### Density

`density` picks one of four levels, and each level sets the row height and the
font size first; the cell padding follows from them
([ADR-146](../../../docs/decisions/ADR-146-build-application-ui-from-the-component-library.md) (a)).
`headerDensity` sets the header row on its own and defaults to `density`;
`titleDensity` does the same for the title bar, through `Title`'s `size`.

| Level         | Use it for                                                             |
| ------------- | ---------------------------------------------------------------------- |
| `dense`       | Many narrow numeric columns a reader scans across rather than reads    |
| `compact`     | The default: a working table of text and numbers                       |
| `comfortable` | A short table read row by row, such as a comparison or a list of links |
| `spacious`    | Rows whose cells hold more than one line, a chart or a control         |

```tsx
// ✅ cells holding a chart: the level sets a taller row and a larger font
<Table columns={columns} density='spacious' layout='static' response={rows} />
```

Both props are the level a saved meta state falls back to, not an override of
it: a reader who picked a level in the settings drawer keeps it. A `rowHeight`
set in the meta state still wins over the level's row height.

---

## Page Header and Headings

A page opens with one `PageHeader`: the breadcrumb trail, the page's single
level-1 heading, an `actions` slot and a description. Below it, every heading is
a `Title` with `variant='plain'`, one `level` per step of the outline: level 2
for a section, level 3 for a part of a section. Never skip a level, and never
pick one for its size.

```tsx
// ✅ one outline, drawn by the package
<PageHeader description='Updated hourly.' title='Orders' />
<section>
  <Title level={2} variant='plain'>Open</Title>
  <Table columns={columns} layout='static' response={open} />
</section>

// ❌ hand-written headings, sized and coloured one by one
<h1 {...stylex.props(styles.pageTitle)}>Orders</h1>
<h3 {...stylex.props(styles.bigLabel)}>Open</h3>
```

- **The document title is not the heading.** `PageHeader` never sets it; the
  route's `meta` export does.
- **Spacing around a heading belongs to its container.** `customStylex` styles
  `Title`'s container, so a margin goes there; the heading's own size, weight
  and colour come from its level.
- **An application draws no raw table, control or heading.** It renders
  `Table`, `Select`, `TextInput`, `Textarea`, `Button` and `Title` instead of
  `<table>`, `<select>`, `<input>`, `<textarea>`, `<button>` and `<h1>`–`<h3>`
  ([ADR-146](../../../docs/decisions/ADR-146-build-application-ui-from-the-component-library.md) (c)).
  The `no-raw-ui-primitives` rule of `@lcabrera/eslint-plugin` reports a raw one
  in application code. An `<input type='hidden'>` is the exception: it carries
  form data and draws nothing. This package itself renders those elements, so
  the rule is never enabled for it.

---

## Controlled Component Contract

All form-like components are **fully controlled** — no internal state for the value:

```tsx
// ✅ Controlled — parent owns value
<RadioOptionGroup
  value={selectedValue}
  onChange={(v) => setSelectedValue(v)}
  options={options}
/>

// ❌ Uncontrolled — component owns hidden state
<RadioOptionGroup defaultValue="left" />
```

**Exception:** UI-only state (open/closed, hover, focus) is always local.

**The native controls are the other exception.** `Select`, `TextInput` and
`Textarea` wrap one native element and take its attributes, so they are uncontrolled with
`defaultValue` and controlled with `value` + `onChange`, as the element is. The
next section is when to use which. `FileInput` is always uncontrolled, because a
file input takes no value from script: the form submits the files it holds, and
the names it lists are UI state read from its change event.

---

## Native Controls in a GET Form

A filter form that puts its values in the URL is a router `<Form method='get'>`
holding named, uncontrolled controls, and a loader that reads
`new URL(request.url).searchParams`. The browser builds the query string; the
component mirrors no value into state and builds no URL.

```tsx
// ✅ submits before hydration as well as after
<Form method='get'>
  <Select defaultValue={state} label='State' name='state' options={states} />
  <TextInput defaultValue={query} label='Search' name='q' />
  <Button type='submit'>Apply</Button>
</Form>;

// ❌ the value lives in state and the URL is assembled by hand
const [q, setQ] = useState('');
<Button onClick={() => navigate(`?q=${q}`)}>Apply</Button>;
```

- **Pick the control by when it must work.** `Select`, `TextInput` and
  `Textarea` are native elements and submit with no script. `VirtualSelect` with `name` submits through
  hidden inputs, which hold the parent's selection state, so it fits a long or
  loaded-on-demand list in a page that is already hydrated.
- **Ids come from `useId`.** A `label` is tied to its control by a generated id
  unless the caller passes `id`, so the server and the client render the same
  markup. A control whose label sits above it renders through the private
  `LabelledControl`, which draws that label in the shared field wrapper, so the
  label is written once rather than in each control.
- **Test it as a browser would.** Build the routes with
  `createGetFormRoutesStub`, render them with `renderServerMarkup` and read the
  query from the server markup's form with `getFormQuery`; then
  `hydrateServerMarkup`, submit, and assert what the results route's loader
  received. All four are in `utils/tests/`.

---

## Conditional Rendering (`noLeakedRender`)

Never render with a bare `{cond && <JSX/>}`. Biome's `noLeakedRender` is
**syntactic** — it flags _every_ `identifier && <JSX/>` (even a real `boolean`),
because a falsy non-boolean (`0`, `''`, `NaN`) renders literally (`{count && …}`
prints a stray `0`). Wrap non-boolean conditions in `Boolean(...)`:

```tsx
const Example = ({ errorMessage, icon, isOpen, isHidden }: ExampleProps) => (
  <div>
    {/* ✅ non-boolean (string | undefined, ReactNode, number) → Boolean() */}
    {Boolean(errorMessage) && <p role='alert'>{errorMessage}</p>}
    {Boolean(icon) && <span>{icon}</span>}

    {/* ✅ already boolean (comparison / negation) → leave BARE;
        Boolean() here would trip unicorn/no-useless-coercion */}
    {isOpen !== false && <Panel />}
    {!isHidden && <Toolbar />}

    {/* ❌ {errorMessage && <p/>}  — bare non-boolean, noLeakedRender */}
    {/* ❌ {!!errorMessage && <p/>} — banned by noImplicitCoercions */}
  </div>
);
```

Do **not** reach for a ternary to dodge it: `{cond ? <X/> : null}` is banned by
`unicorn/no-null` and `{cond ? <X/> : undefined}` is itself a `noLeakedRender`
leak. And do **not** add a `getIsTruthy`-style helper — a `(v) => Boolean(v)`
wrapper is banned by `unicorn/prefer-native-coercion-functions` (it _is_
`Boolean`). `Boolean(cond) &&` is the one idiom that satisfies every linter.
(Wrapping in `Boolean()` opaques TS `&&`-narrowing, so make the rendered body
null-safe — `{Boolean(data?.err) && <p>{data?.err}</p>}`.) See ADR-035 §7.

---

## A Chart Measures Nothing

`LineChart` stretches to its container and renders the same markup on the server
and the client because it reads no size. Follow its shape in any chart that
stretches
([ADR-146](../../../docs/decisions/ADR-146-build-application-ui-from-the-component-library.md) (e)).
`TrendSparkline` is outside this pattern: it is a fixed-size sparkline with its
own `width` and `height`, so its `<circle>` dots cannot stretch, and its links sit
inside its SVG. Its geometry does come from `@lcabrera/utils/chart/*`.

- **Geometry is `@lcabrera/utils/chart/*`.** Scales, nice ticks, line and band
  paths and decimation are pure functions there; a component's `utils/` only
  arranges them. Do not reimplement a path or a scale inside `ui`.
- **One plot, two layers.** Scale every position onto a fixed `viewBox` with
  `preserveAspectRatio="none"`, and give each stroke
  `vectorEffect: 'non-scaling-stroke'` so it keeps its width while the plot
  stretches. Text never goes in that SVG: an axis, tick or marker label is HTML,
  placed with a StyleX dynamic style at the same position written as a
  percentage, so it never stretches either.
- **A dot is a zero-length segment, not a `<circle>`.** A circle stretches into
  an ellipse in a plot that does not keep its aspect ratio; a round line cap on
  a non-scaling stroke stays round. `linePath` of a single point draws one.
- **One path per series and per band.** Draw a dot only where it means
  something (a link, a tone, a series short enough to read); never one
  component per point.
- **Every mark has an accessible name, and the SVG holds nothing interactive.**
  A line, a dot and a marker each carry a `<title>`, and the SVG is
  `role="img"` named by its title. A linked point is not drawn inside it: it is
  a router `Link` in an HTML list laid over the plot, placed by percentage like
  the labels and named by `aria-label`. An image's children leave the
  accessibility tree, and a `role="group"` on the SVG would stand in for the
  list element that already says what the links are.
- **Nothing leaves the plot.** An axis `domain` can be narrower than the data, and
  the SVG's `overflow` is visible so a stroke on an edge stays whole. Clip each
  line and band with a `clipPath` a small margin outside the plot, with its id
  from `useId`, and drop any dot, link, tick or marker outside the plot.
- **Prove it with a server render.** A chart's tests compare `renderToString`
  with the client render, hydrate the server markup with no recoverable error,
  and render once in the `node` environment, where any read of `window` throws.

`Heatmap` measures nothing either, but it does not stretch: `cellSize` fixes the
size of its SVG. These rules apply to any chart of that shape:

- **The rects stay in one group.** Every position is a `rect` in a single `<g>`,
  whatever else the chart holds, and the SVG holds nothing interactive.
- **The role follows the links.** With no link the SVG is `role="img"`, and each
  rect carries a `<title>`. With a link the SVG is `aria-hidden`, and an HTML
  `<table role="grid">` of the same rows and columns lies over it, named by the
  SVG's title. A cell with `to` is a router `Link` filling its `<td>`, and a cell
  without one is a `<td>` named by `title`.
- **One tab stop.** Linked cells rove like the Table's cells and reuse its key
  map, with the movement skipping any cell without a link. Hold the tab stop by
  the cell's identity rather than its index, and use no effect: the handler
  focuses the target, and the focus event moves the stop. A hidden data table
  carries no links, so it adds no tab stops.
- **Colour is never the only signal.** Patterns are defined once in `defs`, with
  ids from `useId`, and painted by a second rect over the fill, so they work over
  any tone. A legend swatch reuses the same definitions. A missing position has a
  dashed outline and no fill, so it never reads as the low end of a scale.

## A Time Grid Draws Wall-Clock Rows

`Agenda` is the package's grid of time slots, and these rules apply to any grid
of that shape ([ADR-189](../../../docs/decisions/ADR-189-an-agenda-groups-a-week-by-day-and-draws-wall-clock-rows-in-one-time-zone.md)):

- **One time zone, named by the caller.** The grid takes an IANA `timeZone`
  and dates as `YYYY-MM-DD` in it. Instants become wall times through `Intl`
  (`getZonedWallTime`) and back through `toZonedInstant`, never through the
  host's zone, so the server and the browser draw the same rows.
- **Text formats come from `useLocale`.** Day and time formats are option
  objects in the component's constants, formatted with `getDateTimeFormatter`
  in the locale in use. Every word comes from the component's section of the
  translations or from a prop.
- **The role follows what can be selected.** A `<table>` takes `role="grid"`
  only when it holds a focus target, and stays a plain table otherwise.
  Targets rove like `Heatmap`'s cells: one tab stop held by
  the target's key, the Table's key map for the move, and no
  `preventDefault` when the move goes nowhere.
- **Render every row on the server.** A free slot that is a link must exist
  before hydration, so a time grid does not virtualize; its row count is
  bounded by the slot length.
- **A short block is never cut with no way to read it.** The label stays on
  one line with an ellipsis, the full text is the accessible name, and a
  `Tooltip` shows it on hover and on focus.
- **Theming is a var group.** A `*.vars.stylex.ts` file holds `defineVars`
  with every value `initial`, and the component's `*.stylex.ts` reads each one
  with its own fallback, as `stickyHeaderBandVars` does. `customStylex` is
  merged last.

## Naming Conventions

| Thing                  | Convention                                     | Example                      |
| ---------------------- | ---------------------------------------------- | ---------------------------- |
| Component              | PascalCase                                     | `VirtualSelectTrigger`       |
| Hook                   | camelCase `use` prefix                         | `useVirtualization`          |
| Utility function       | camelCase                                      | `getFilteredOptions`         |
| Utility file           | `.util.ts` suffix                              | `getFilteredOptions.util.ts` |
| StyleX file            | `.stylex.ts` suffix                            | `Button.stylex.ts`           |
| Type file              | `.types.ts` suffix                             | `Button.types.ts`            |
| Context file           | `.context.ts` suffix                           | `TableData.context.ts`       |
| Constants file         | `.constants.ts` suffix                         | `VirtualList.constants.ts`   |
| Test file              | `.test.tsx` suffix, co-located                 | `Button.test.tsx`            |
| Exported styles object | `styles` (local) or `componentStyles` (shared) | `buttonStyles`               |
| Props type             | `ComponentNameProps`                           | `ButtonProps`                |

---

## Props Forwarding

Components that wrap a native HTML element extend `ComponentPropsWithoutRef<'element'>` and spread `...rest` after their own props, so consumers can pass any native attribute:

```tsx
// Types
type MyProps = ComponentPropsWithoutRef<'div'> & {
  myProp: string;
};

// Component
export const MyComponent = ({ myProp, ...rest }: MyProps) => (
  <div {...rest} {...stylex.props(styles.container)}>
    {/* StyleX props come AFTER ...rest to ensure styles win */}
  </div>
);
```

> Note: `stylex.props()` spread must always come **after** `{...rest}` to prevent consumers from overriding StyleX-managed styles with a raw `style` or `className`.

**An attribute a component's correctness depends on goes after `{...rest}` too.**
The default is to spread `...rest` first so consumers can override anything —
that is the point of forwarding. But the Table grid's `role`, `scope`,
`aria-sort` and `aria-rowcount` are the _only_ source of semantics the CSS has
stripped (see "ARIA Roles Are Declared, Never Inherited"), and an attribute any
caller can replace by accident is a default, not a contract. Those are written
after the spread, and each has a test asserting a conflicting prop does not win —
without one, the spread order is a convention that nothing enforces.

---

## Architecture Documentation Rule

An `ARCHITECTURE.md` is for a **system**, not for every component folder.
Read the system file when the change is inside Table, Form, or another
cluster whose wiring is not visible from one file. Do not create one for a
leaf, and do not update a Props table or a file-tree listing — those are
copies of the code.

The inventory row, the types file, and
[ADR-088](../../../docs/decisions/ADR-088-keep-living-architecture-docs-on-systems-not-on-every-folder.md)
are the rest of the map. Comments follow `AGENTS.md` §7: only what the code
cannot say, kept short.
