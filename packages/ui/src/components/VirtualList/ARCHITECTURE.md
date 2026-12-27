# VirtualList Architecture

Virtualized, searchable, multi-select list with infinite scroll, skeleton loading, and filter-mode toolbar. Internally wired with the repo's **single-context, stores-per-concern external store** pattern (see `contexts/ARCHITECTURE.md`), mirroring `TableConfig`: the public `VirtualList` is a thin shell mounting one `VirtualListProvider` (`listStore` + `dataStore`) around the provider-less `VirtualListContent`; every delegate self-connects through one-liner selector hooks and action hooks instead of receiving drilled props.

Composing components provide the same context by **composition** instead of rendering `VirtualList`: `VirtualSelectProvider` renders `VirtualListProvider` around its children and renders `VirtualListContent` where the list belongs — `VirtualSelect` is the canonical example (its header reads selectors from the same stores while the list is closed).

## File Structure

```
VirtualList/
├── index.ts                         → Barrel export (VirtualList, VirtualListContent, VirtualListDataState)
├── VirtualList.component.tsx        → Thin shell: providers + VirtualListContent
├── VirtualList.types.ts             → Public props + store state types (config/ui/data, content mode)
├── VirtualList.constants.ts         → ITEM_HEIGHT, LIST_MAX_HEIGHT, DEFAULT_CONTAINER_HEIGHT, SCROLL_THRESHOLD
├── VirtualList.stylex.ts            → Shared option-row/container styles used by SelectAllOption, SelectOption and root container
│
├── contexts/                        → Single context, stores per concern (see contexts/ARCHITECTURE.md)
│   ├── VirtualListContext.*         → listStore + dataStore + callbacks; VirtualListProvider
│   ├── list/                        → listStore: config mirror + list-owned UI state (slice: list/)
│   └── data/                        → dataStore: props mirror + pre-computed derived state (slice: data/)
│
├── VirtualListContent/              → Provider-less composition: container + Header/Body
│                                      (zero props — layout via list selectors; exported for composed-provider use)
│
├── VirtualListHeader/               → Self-connected search input and clear button (zero props)
│
├── VirtualListBody/                 → Bordered panel: scroll container + infinite-scroll sentinel, then the footer (zero props — layout via list selectors)
│   ├── hooks/useVirtualListInfiniteScroll.hook.ts
│   │                                → Observer wiring: sentinel only in the `list` content mode; suppresses fill-fetch while a client filter is active
│   ├── VirtualListBodyChildren/     → useVirtualization + content-mode dispatch (prop: scrollContainerRef)
│   └── VirtualListBodyOptions/      → Virtual window renderer (props: startIndex, endIndex, offsetY, totalHeight)
│
├── VirtualizedOption/               → Self-connected per-row owner (prop: index)
├── SelectAllOption/                 → "Select All / Deselect All" text over SelectOption
├── SelectOption/                    → Pure single option row with optional checkbox
├── SkeletonOptions/                 → Pure shimmer placeholder rows during initial load
│
├── VirtualListFooter/               → Self-connected status bar (zero props)
│   └── ListFilterModeButton/        → Store-connected wrapper per filter mode (props: count, icon, mode, tooltip)
│
└── utils/                           → Pure derivations behind the store writers
    ├── resolveListDerivedState.util.ts  → Composes the filtering/mode/loading utils below into the derived store slice
    ├── getFilteredOptions.util.ts       → Search + filter-mode filtering
    ├── getIsAllSelected.util.ts         → All-visible-selected check
    ├── resolveContentMode.util.ts       → loading | empty | list dispatch
    ├── resolveIsInitialLoading.util.ts  → Initial-load/bootstrap window detection
    └── isClientFilterActive.util.ts     → Search/filter-mode active? (VirtualListBody gates infinite-scroll fill on it)
```

## Component Hierarchy

```mermaid
graph TD
  VL["VirtualList (shell)"] --> PROV["VirtualListProvider (listStore + dataStore)"]
  PROV --> VLC["VirtualListContent (provider-less)"]
  VLC --> VLH["VirtualListHeader"]
  VLC --> VLB["VirtualListBody (scroll container + sentinel)"]
  VLB --> VLF["VirtualListFooter"]
  VLB --> VLBC["VirtualListBodyChildren (useVirtualization + mode dispatch)"]
  VLBC -->|loading| SKO["SkeletonOptions"]
  VLBC -->|empty| IB["InfoBox 'No options found'"]
  VLBC -->|list| VLBO["VirtualListBodyOptions (virtual window)"]
  VLBO --> VO["VirtualizedOption × (endIndex - startIndex)"]
  VO -->|"index 0 (select-all shown)"| SAO["SelectAllOption"]
  VO -->|otherwise| SO["SelectOption"]
  VLF --> LFMB["ListFilterModeButton × 3"]
```

## State Ownership Rule

Every store slice is read — and every action dispatched — inside the component that renders it. Selectors are strict one-liners over one slice store hook (`useListStore` / `useListDataStore`); derived values are pre-computed into the data store, never derived in selectors. The only remaining props are presentation flags and producer→direct-child virtualization values (same shape as `TableBody → TableBodyRows`).

| Delegate                                               | Selectors read                                                                                                                                                                                                                                     | Actions dispatched                                                                                 | Props kept                                             |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| `VirtualList` (shell)                                  | — (no store wiring in the shell)                                                                                                                                                                                                                   | —                                                                                                  | public API (unchanged)                                 |
| `VirtualListContent`                                   | `useGetShouldFillHeight` (list)                                                                                                                                                                                                                    | —                                                                                                  | none                                                   |
| `VirtualListHeader`                                    | `useGetIsTopAttached`, `useGetSearchTerm`, `useGetSearchInputName`, `useGetActiveIndex`, `useGetListboxId` (list), `useGetContentMode`, `useGetTotalItems` (data)                                                                                  | `useSetSearchTerm`, `useClearSearch`, `useFocusSearch`, `useSetActiveIndex`, `usePickActiveOption` | none                                                   |
| `VirtualListBody`                                      | `useGetHasMore`, `useGetIsLoadingOptions` (data), `useGetHasFetchMore`, `useGetListMaxHeight`, `useGetShouldFillHeight` (list)                                                                                                                     | `useFetchMore`                                                                                     | none                                                   |
| `VirtualListBodyChildren`                              | `useGetContentMode`, `useGetTotalItems` (data), `useGetActiveIndex` (list, scrolls it into view)                                                                                                                                                   | —                                                                                                  | `scrollContainerRef` (producer→child)                  |
| `VirtualListBodyOptions`                               | `useGetFilteredOptions`, `useGetShouldShowSelectAll` (data), `useGetActiveIndex` (list)                                                                                                                                                            | —                                                                                                  | `startIndex`, `endIndex`, `offsetY`, `totalHeight`     |
| `VirtualizedOption`                                    | `useGetFilteredOptions`, `useGetHasMore`, `useGetIsAllSelected`, `useGetIsLoadingOptions`, `useGetSelectedValues`, `useGetShouldShowSelectAll`, `useGetTotalItems` (data), `useGetHasCheckboxes`, `useGetIsActiveOption`, `useGetListboxId` (list) | `usePickOption`, `useToggleSelectAll`, `useSetActiveIndex`                                         | `index`                                                |
| `VirtualListFooter`                                    | `useGetIsLoading`, `useGetIsLoadingMore`, `useGetLoadedCount`, `useGetSelectedCount`, `useGetTotalCount` (data), `useGetHasCheckboxes`, `useGetShouldShowLoadedCount` (list)                                                                       | —                                                                                                  | none                                                   |
| `ListFilterModeButton`                                 | `useGetListFilterMode` (list)                                                                                                                                                                                                                      | `useSetListFilterMode`                                                                             | `count`, `icon`, `mode`, `tooltip` (presentation only) |
| `SelectAllOption` / `SelectOption` / `SkeletonOptions` | — (pure presentational leaves; `VirtualizedOption`/`VirtualListBodyChildren` are their store-connected owners)                                                                                                                                     | —                                                                                                  | full presentational surface                            |

## Data Flow

```mermaid
graph TD
  Parent["Parent component"] -->|"dataState, filter, listState"| VL["VirtualList (shell)"]
  VL --> PROV["VirtualListProvider"]
  PROV -->|"list-sync effect: config subset, ui preserved"| LS["listStore (config + ui)"]
  PROV -->|"data-sync effect: mirror + resolveListDerivedState"| DS["dataStore (mirror + derived)"]

  LS --> SEL["one-liner selector hooks"]
  DS --> SEL
  SEL --> Delegates["self-connected delegates"]

  Delegates -->|"search / mode"| UIACT["ui actions: listStore.set + recompute derived → dataStore.set"]
  Delegates -->|"toggle / select-all"| DACT["data actions: snapshot → onChange(SelectFilter)"]
  DACT --> Parent
  Parent -->|"new filter/dataState props"| PROV
```

Selection is **parent-owned** (controlled-component contract): the `dataStore` only mirrors `filter.values` for reads; toggle actions emit the next `SelectFilter` through `onChange` and the value round-trips through the parent. The `listStore` carries both the config-props mirror and the list-owned UI state (`searchTerm`, `listFilterMode`, `activeIndex`) — the two halves have distinct writers (provider sync vs. UI actions), see `contexts/ARCHITECTURE.md` → Writer-Boundary Rule.

## Virtualization Strategy

Virtualization state stays in **local hooks**, mirroring the Table (`TableBody`): `VirtualListBody` owns the scroll container ref; `VirtualListBodyChildren` runs `useVirtualization` against it (with `totalItems` from the store) and passes the window (`startIndex`, `endIndex`, `offsetY`, `totalHeight`) producer→direct-child into `VirtualListBodyOptions`, which renders only `endIndex - startIndex` `VirtualizedOption` elements translated via CSS `translateY`.

The outer options list is explicitly sized with `border-box`, `width: 100%`,
`max-width: 100%`, and `min-width: 0` so embedded lists stay inside constrained
parents such as drawer filter cards.

| Constant                   | Value       | Role                                             |
| -------------------------- | ----------- | ------------------------------------------------ |
| `ITEM_HEIGHT`              | `36 px`     | Fixed row height (enables O(1) offset math)      |
| `LIST_MAX_HEIGHT`          | `18.75 rem` | Default `max-height` of the scroll container     |
| `DEFAULT_CONTAINER_HEIGHT` | `300 px`    | Fallback before the ref is measured              |
| `SCROLL_THRESHOLD`         | `50 px`     | Distance from bottom that triggers `onFetchMore` |

## Keyboard and Screen Reader

The search box is a `combobox` and keeps the focus. The scroll container is the
`listbox` it controls, in the `list` content mode only; the box says it is
collapsed in the other two. Each row, Select All included, is an `option` with
`aria-selected`. The checkbox drawn in it is decoration, hidden and `inert`.

`activeIndex` in the list store is the one source for the active option: the
header turns it into `aria-activedescendant`, `VirtualizedOption` draws it and
`useScrollActiveIntoView` scrolls to it. `resolveNextActiveIndex` holds the key
rules. Searching makes the first match active, skipping Select All. Enter picks
through `usePickActiveOption`, and does nothing while options load, as a click
does. Both end in `usePickOption`: without checkboxes, picking the selected
option sends the same value again instead of taking it out.

**The active option is always in the document.** `aria-activedescendant` may only
name an element that exists, and a virtual window can leave the active row behind
(End in a long list, or a wheel scroll). `VirtualListBodyOptions` then renders
that one row on its own, at its real offset. `aria-posinset` and `aria-setsize`
give the place in the full set, with `-1` as the size while more can be loaded.

## Infinite Scroll

A 1px sentinel element is rendered at the end of the scroll container and
watched with `useInfiniteScrollObserver` (`@lcabrera/ui/hooks`). `IntersectionObserver`
computes proximity off the layout pass; `SCROLL_THRESHOLD` is passed as the
bottom `rootMargin`. The observer inputs come from selectors and the fetch is
dispatched through the `useFetchMore` action.

The sentinel exists **only in the `list` content mode**, because it marks the end
of the rendered options and the other modes render none. It is an in-flow sibling
of the body content, so in the `empty`/`loading` modes it would be the only child
giving the scroll container a `scrollHeight` — a phantom overflow that both paints
a scrollbar over "No options found" and reads to the observer as a real
scrolled-to-bottom, defeating the `shouldFetchToFill` guard and fetching every
remaining page (#432). Bootstrapping the first page is `onFetchInitial`'s job, not
the sentinel's.

```mermaid
graph TD
  Sentinel["sentinel intersects root + rootMargin(SCROLL_THRESHOLD)"] --> HasMore{"contentMode === 'list' && hasMore && !isLoadingOptions && hasFetchMore?"}
  HasMore -->|yes| Fetch["useFetchMore() → onFetchMore()"]
  HasMore -->|no| Skip["(observer not attached)"]
```

The initial fetch (`onFetchInitial`) fires once from a `VirtualListProvider` effect on mount — i.e. when the stores come alive. With a composing provider (`VirtualSelectProvider`) that is the composing component's mount, not the list's. A handler with a new identity does not fetch again, so an inline one is safe without React Compiler; a list whose source changes takes a new `key`.

## Filter Modes

| Mode           | Visible options                     |
| -------------- | ----------------------------------- |
| `'all'`        | All loaded options (post-search)    |
| `'selected'`   | Only options in `filter.values`     |
| `'unselected'` | Only options NOT in `filter.values` |

## Props

| Prop               | Type                              | Default      | Description                                      |
| ------------------ | --------------------------------- | ------------ | ------------------------------------------------ |
| `dataState`        | `VirtualListDataState`            | —            | Loading flags, data array, optional totalCount   |
| `filter`           | `SelectFilter`                    | —            | Controlled selected values (`filter.values`)     |
| `hasCheckboxes`    | `boolean`                         | `true`       | Show checkboxes next to options                  |
| `hasSelectAll`     | `boolean`                         | `true`       | Show "Select All" row when >1 option exists      |
| `listMaxHeight`    | `string`                          | `'18.75rem'` | CSS max-height of the scrollable list            |
| `name`             | `string`                          | —            | `name` attribute on the search input             |
| `onChange`         | `(filter?: SelectFilter) => void` | —            | Called on every selection change                 |
| `onFetchInitial`   | `() => Promise<void> \| void`     | —            | Fetches data on mount                            |
| `onFetchMore`      | `() => Promise<void> \| void`     | —            | Fetches next page when near bottom               |
| `shouldFillHeight` | `boolean`                         | `false`      | Expand list to fill all available vertical space |

The search box and the option list draw as one bordered group, with no gap between them and the outer corners rounded. The footer is the last row of the option list's bordered box, under a divider, so it is drawn on the list's own background wherever the list is placed. It renders nothing until an option has loaded. `shouldShowLoadedCount` is not a `VirtualList` prop: a composing provider sets it on `listState` (`VirtualSelect` passes its own prop of that name), it defaults to `true`, and with it `false` the footer drops the count line and renders nothing at all when there are no checkboxes to filter by. `isTopAttached` is not a prop: it is list UI state, kept across a config re-sync like `searchTerm`, and written through `useSetIsTopAttached`. It squares the group's top corners for a control drawn flush on top of it; `VirtualSelectDropdown` sets it while the list sits under the select's trigger.

Every option row, the Select All row and each skeleton row is exactly `ITEM_HEIGHT` tall, applied from the constant through `styles.option`, so the scroll area the virtualizer computes (`count × ITEM_HEIGHT`) is the height the rows actually take. A row sized by its padding and content overflowed that area once the list stopped having a fixed height, and showed a scrollbar on a list that fit.

The scroll area's height comes from `resolveListHeight`: every **loaded** option plus the Select All row, times `ITEM_HEIGHT`, capped by `listMaxHeight`, and the full `listMaxHeight` while nothing has loaded. It counts loaded options, not filtered ones, so a search, a `selected`/`unselected` filter mode or an empty result never changes the list's height; a short list still ends at its last option. It is a `height`, not a `min-height`, so a capped floating dropdown can still shrink it.
