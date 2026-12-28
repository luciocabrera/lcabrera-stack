# VirtualSelect Architecture

Dropdown select component (single or multi) backed by a virtualized list, with tag-chip display, overflow counting, and optional async infinite-scroll data loading.

`VirtualSelect` is a **thin shell over one provider** — `VirtualSelectProvider`, which provides its own `VirtualSelectContext` (select-level presentation metadata in a meta store) **and composes `VirtualListProvider`** around the children, so delegates read two contexts with no provider nesting in the shell. Every delegate — header, trigger, div trigger, dropdown — is fully self-connected, consuming selectors and actions where the value is actually rendered; the only surviving props are producer→direct-child values (`triggerRef`, `children`). List-layout config (`listMaxHeight`, `shouldFillHeight`, `shouldShowLoadedCount`) lives in the **list store**, not the meta store, so `VirtualListContent`/`VirtualListBody` read it in standalone VirtualList use too. Selection stays parent-owned: list changes exit through the shell's `onChange` mapping passed on the `listState` group.

## File Structure

```
VirtualSelect/
├── index.ts                          → Barrel export
├── VirtualSelect.component.tsx       → Shell: option label↔value resolution, open state,
│                                        provider mounting, list-change → onChange mapping
├── VirtualSelect.types.ts            → VirtualSelectProps, VirtualSelectMode, VirtualSelectMetaState
├── VirtualSelect.stylex.ts           → Container styles
│
├── contexts/                         → VirtualSelectProvider: meta store + toggle action,
│   └── (see contexts/ARCHITECTURE.md)  composes VirtualListProvider
│
├── VirtualSelectHeader/              → Private delegate — busy overlay + trigger composition;
│                                        zero props, reads only isBusy — deliberately, so a
│                                        disabled select structurally cannot shimmer
│
├── VirtualSelectDropdown/            → Private delegate — positioned shell around
│                                        VirtualListContent; zero props (meta + list config selectors)
│
├── VirtualSelectTrigger/             → Self-connected trigger button (placeholder / label / tags,
│                                        owns overflow)
│   ├── index.ts
│   ├── VirtualSelectTrigger.component.tsx
│   ├── VirtualSelectTrigger.stylex.ts
│   └── VirtualSelectTrigger.types.ts
│
├── hooks/
│   ├── useVirtualSelect.hook.ts             → Shell derivation/wiring (ids, options mapping, open-state lifecycle, onChange bridge)
│   ├── useVirtualSelectDropdown.hook.ts     → Open/close state + onOpenChange notification
│   └── useVirtualSelectTagOverflow.hook.ts  → ResizeObserver-driven visible tag count
│
└── utils/                           → option/selection/overflow resolution
    └── index.ts
```

`VirtualSelectHeader` and `VirtualSelectDropdown` are private delegates (no `index.ts`, imported via direct file paths — ADR-007); both have zero props, so they carry no `.types.ts`.

## Component Hierarchy

```mermaid
graph TD
  VS["VirtualSelect (shell)"] --> SP["VirtualSelectProvider (metaStore)"]
  SP --> LP["VirtualListProvider (composed — listStore + dataStore)"]
  LP --> VSH["VirtualSelectHeader (zero props)"]
  LP --> VSD["VirtualSelectDropdown (zero props)"]
  VSH --> VST["VirtualSelectTrigger (zero props)"]
  VST --> VSDT["VirtualSelectDivTrigger (children + triggerRef)"]
  VSD --> VLC["VirtualListContent (provider-less, zero props)"]
```

## State Ownership Rule

Every store slice is read — and every action dispatched — inside the component that renders it, and **each piece of state has exactly one owning store** (select metadata → meta store; list config/callbacks + search/filter-mode → list store; data + selection → list data store). The shell holds no store wiring; it owns only the select-level concerns it mirrors into the provider.

| Delegate                    | Selectors read                                                                                                                                                                                                      | Actions dispatched                                                              | Props kept                                                    |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `VirtualSelect` (shell)     | — (mounts the provider)                                                                                                                                                                                             | — (`onChange` mapping lives on the `listState`)                                 | public API (unchanged)                                        |
| `VirtualSelectHeader`       | `useGetIsBusy` (meta) — only what it renders itself (the overlay)                                                                                                                                                   | —                                                                               | none                                                          |
| `VirtualSelectTrigger`      | `useVirtualSelectTrigger` reads the trigger's own metadata (meta), `useGetLabelId`/`useGetListboxId` (list) and `useGetSelectedValues` (data); styles from `useTriggerStyleProps`                                   | `useToggleDropdown` (meta), `useToggleOption` (data), `useFocusSearch` (list)   | none (overflow is local; `triggerRef` comes from the context) |
| `VirtualSelectDivTrigger`   | `useGetIsAlwaysOpen`, `useGetIsInert` (meta); styles from `useTriggerStyleProps`                                                                                                                                    | —                                                                               | `children`, `controlProps`, `triggerRef` (producer→child)     |
| `VirtualSelectLabel`        | `useGetLabelId` (list)                                                                                                                                                                                              | —                                                                               | `label` (shell prop)                                          |
| `VirtualSelectHiddenInputs` | —                                                                                                                                                                                                                   | —                                                                               | `name`, `selected` (shell props)                              |
| `VirtualSelectDropdown`     | `useGetCustomStylex`, `useGetIsAlwaysOpen`, `useGetIsListVisible`, `useGetIsOpenedByTouch`, `useGetPlacement` (meta); `useGetShouldFillHeight` (list); writes `isTopAttached` through `useSyncIsTopAttached` (list) | `useCloseDropdown` (meta), `useActivateSelectedOption`, `useFocusSearch` (list) | none                                                          |

## Data Flow

```mermaid
graph TD
  Parent -->|"selected[], onChange, options/dataState"| VS["VirtualSelect (shell)"]

  VS -->|"metaState (metadata + onClose/onToggleDropdown)"| SP["VirtualSelectProvider → metaStore"]
  VS -->|"listState.onChange = handleListChange"| LP["VirtualListProvider (composed)"]
  VS -->|"dataState ?? fallback, filter = selectedLabels"| LP

  SP -->|"meta selectors"| VST["VirtualSelectTrigger"]
  SP -->|"meta selectors"| VSD["VirtualSelectDropdown"]
  LP -->|"useGetSelectedValues"| VST
  VST -->|"useToggleOption (tag removal) / useToggleDropdown"| LP
  LP --> VLC["VirtualListContent (options, footer)"]
  VLC -->|"toggle / select-all actions"| LP

  LP -->|"onChange(SelectFilter) → resolveVirtualSelectChange"| VS
  VS -->|"mode=single: onChange(new value) + closeDropdown"| Parent
  VS -->|"mode=multi: onChange(all values), stays open"| Parent
```

The shell resolves the option mapping (`resolveVirtualSelectOptions`), the effective data state (`dataState ?? buildFallbackDataState`), and the open state (`useVirtualSelectDropdown`); every list-side selection change — option toggle, select-all, and header tag removal alike — funnels through the list context's `onChange` (`handleListChange`, passed on `listState`), which maps labels back to values via `resolveVirtualSelectChange` and closes the dropdown after a single-mode pick.

An option's `avatar` takes the same way as its label. The list knows an option by its label alone, so `resolveVirtualSelectOptions` builds a map from label to avatar, the shell passes it on `listState`, and `useGetOptionAvatar(label)` reads it in the row and, for the chosen option of a `single` select, in the trigger. The avatar is `isDecorative`, and in the trigger it stands outside the element the value id is on, so names and descriptions stay the label.

## Provider Lifetime (differs from standalone VirtualList)

The provider lives for the **select's lifetime**, not per dropdown open:

- `onFetchInitial` fires once when the select mounts (the data store comes alive), not on every open.
- Loaded data and the filter mode persist across close/reopen cycles. The search term does not: `useEnterList` clears it as a floating list closes, so the list never opens on an old search.
- Only the dropdown's DOM (`VirtualListContent`) unmounts while closed; the trigger keeps reading the selected labels from the store the whole time.

## Selection Modes

| Mode     | Trigger display      | List store flags                            | On change                              |
| -------- | -------------------- | ------------------------------------------- | -------------------------------------- |
| `single` | Single text label    | `hasCheckboxes=false`, `hasSelectAll=false` | Pick newly added value, close dropdown |
| `multi`  | Tag chips + overflow | `hasCheckboxes=true`, `hasSelectAll=true`   | Forward full values array, stay open   |

In `single` mode `onChange` gets one value for a pick, `['']` for an option whose
value is an empty string, and `[]` only when the selection is cleared.

## Dropdown Positioning

Owned by `VirtualSelectDropdown`: `getDropdownStyle({ isAlwaysOpen, shouldFillHeight })` picks between floating (`dropdownFloatingPosition` — promoted to the top layer so no scrolling ancestor can clip it), inline (`dropdownStatic`), and fill-height (`dropdownStaticFill`) positioning. The shell supplies the anchor: its `containerRef` is passed to the provider as `anchorRef`, and the dropdown measures against it.

Where a floating dropdown opens is the `placement` prop. `resolveDropdownPlacement` returns a `top`, a `maxHeight` and the `side` it picks, and the list shrinks to the cap and scrolls. `bottom` and `top` fix the side, and their cap never drops under `DROPDOWN_MIN_USABLE_HEIGHT_PX`: with less room than that on its side, the list keeps the minimum height and `top` is clamped to stay `DROPDOWN_GAP_PX` inside the viewport, so it overlaps its own trigger rather than running past an edge it cannot be scrolled back from. `auto`, the default, opens below and moves above only when the list overflows a space below smaller than `DROPDOWN_MIN_USABLE_HEIGHT_PX` and above has more room (`shouldOpenAbove`). The overflow comparison is strict on purpose: once the cap applies, the measured height equals the space below, and a `>=` would read that as overflowing and flip a list that had settled. Below, the list attaches flush to the trigger: the dropdown writes the list store's `isTopAttached` (also true when `isAlwaysOpen`), the search box squares its top corners, and an open trigger reading the same flag squares its bottom corners and makes its bottom border transparent. The border keeps its width: a trigger that got shorter on opening would make the page shorter, and at the end of a scrolling container that scrolls it. Above, it keeps `DROPDOWN_GAP_PX` of space, because the list's bottom edge, with its footer, faces the trigger there.

`attachedEdge` (`'top' | 'bottom'`) is for a select stacked flush against another control. It goes through the meta store to both triggers, which build their styles through `useTriggerStyleProps`: `bottom` drops the trigger's bottom border and corners, so the control below draws the dividing line; `top` squares the top corners, after the always-open trigger's own rounding. The table's filter inputs use it to join the operator select to an always-open value list beneath it.

The container and dropdown use explicit `border-box`, `min-width: 0`, and
`max-width: 100%` sizing so both floating and always-open variants remain
contained by drawer/card parents.

`customStylex` styles the dropdown **surface** only. It is composed after the
surface styles (so a consumer can change the elevation, borders or padding) and
before the positioning styles (so it cannot move the list). Reaching for it to
reposition a dropdown is a sign the variant is wrong, not the styling.

## Static vs. Async Data

```mermaid
graph TD
  A["VirtualSelect mounts"] --> B{"dataState prop provided?"}
  B -->|yes| C["use dataState directly (async/paginated)"]
  B -->|no| D["wrap options[] in synthetic VirtualListDataState (hasMore=false, isLoading=false)"]
  C & D --> P["pass effectiveDataState to VirtualSelectProvider (→ VirtualListProvider)"]
```

## Tag Overflow (multi mode)

Owned by `VirtualSelectTrigger`: the trigger holds its own ref, runs `useVirtualSelectTagOverflow` (ResizeObserver → `countVisibleTags`), and splits the store-read selected labels into `visibleTags` + `overflowCount` via `resolveTagOverflow`.

## Click-Outside Handling

`useClickOutside` listens on `containerRef` (wraps both header and dropdown). When a click lands outside the container, `closeDropdown()` sets `isOpen = false`.

## Keyboard and Screen Reader

The trigger is a `button` that opens a listbox. The `combobox` is the search box
inside the dropdown: focus goes there when the list opens and stays there, and
`aria-activedescendant` names the active option. How the list moves that option
is in the VirtualList architecture. The shell adds what depends on the trigger:

- `useTriggerKeyDown`: ArrowDown and ArrowUp open the list, or enter it when it
  is already open. Delete and Backspace clear a single value. Choosing the
  chosen option again, with a click, a tap or Enter, keeps the value and closes.
  Without a keyboard, the way to clear a single value is an option whose value is
  an empty string, so an optional list has to offer one.
- `useEnterList`: on opening, the chosen option becomes active and the search box
  takes the focus. A list opened with a finger skips the focus, so the on-screen
  keyboard does not cover it. The focus needs the dropdown to be rendered, so an
  unplaced dropdown is transparent rather than `visibility: hidden`. On closing,
  by any route, it clears the search.
- `useLeaveDropdown`: Escape closes the list, returns to the trigger and stops
  there, so a dialog around the select stays open. Focus moving out of the select
  closes the list without pulling the focus back.

## What Closes a Floating List on Scroll

A scroll that moves the trigger away closes a floating list. Only an element that
contains the trigger counts, so a neighbour that is still scrolling, such as a tab
strip bringing its tab into view, leaves the list open.

A move of up to `DROPDOWN_SCROLL_TOLERANCE_PX` is followed instead, because
content that changes height as the list opens can scroll the page by a pixel.
`getScrollDrift` adds up every scroll since the list opened, so a slow scroll
closes it too. A move the resize observer reports is not a scroll and does not
count.

## Label and Form Submission

Both are private delegates the shell renders inside the container, so the
dropdown still anchors to one element. There are two ways to name a select:

- `label` draws the text through `VirtualSelectLabel`. The trigger sets
  `aria-labelledby="<labelId> <its own id>"`, so its name is the label and then
  the current selection.
- `aria-labelledby` points at a label drawn outside, as a form field does. The
  name is that label alone, and the shown values come first in
  `aria-describedby`, before the ids the caller passed.

`label` wins when both are given. Either id also names the `listbox`, in every
mode. A click on the label focuses the trigger without opening it
(`useFocusOnLabelClick`). The always-open shell is not a control and takes no
label wiring.

`VirtualSelectHiddenInputs` renders one `<input type="hidden">` per value in
`selected` under `name`. The
selection lives in the parent's state, so before hydration the form submits
only what the server rendered; a form that must work without script uses the
native `Select` instead.

## Busy and Disabled

Two causes, one effect on interaction and only one on paint. `isBusy` says the
parent is loading; `isDisabled` says this select is not to be used. Both make the
select inert — `useVirtualSelectDropdown` and `useVirtualSelectTrigger` read
`isInert`, which is either one, and suppress `toggleDropdown` — but the shimmer
overlay belongs to `isBusy` alone, and `VirtualSelectHeader` reads that selector
and no other, so it cannot be drawn for a disabled select.

The look is apart too. A disabled trigger has the muted fill, border and text of
a disabled input (`triggerDisabled`), and its tags carry no remove button: a tag's
button acts on its own, so the inert trigger around it would not stop it. A busy
trigger only fades, and keeps its tags as they are.

That separation is the fix for a real bug rather than a tidy-up: with no disabled
state, a caller that needed one reached for `isBusy`, and the "Select a
function…" picker shimmered permanently.

## Props

The table that stood here listed every prop with its type and default, which is
`VirtualSelectProps` written twice — and it went stale the moment `isDisabled`
landed, still naming `isBusy` as the only way to make the trigger inert. Read the
type. What it cannot tell you is above: which of the two inert causes draws a
shimmer, and why they are separate.
