# SidePanel Component Architecture

## File Structure

```
SidePanel/
├── index.ts                          → Barrel export: SidePanel + all sub-components
├── SidePanel.component.tsx           → Root selector: isPinned ? PinnedSidePanel : DialogSidePanel
├── SidePanel.types.ts               → SidePanelProps + variant types
├── SidePanel.stylex.ts               → All root styles (local variants)
├── SidePanelName.context.ts          → The panel's accessible name, for SidePanelBody
├── SidePanel.constants.ts            → The resize band: min width, max viewport ratio, keyboard steps
├── hooks/useSidePanelResize.hook.ts  → Pointer + keyboard resize gesture, and the band it stays inside
├── hooks/useSidePanelHostWidth.hook.ts → The panel's painted width, for a panel with no width of its own
├── hooks/useSidePanelLightDismiss.hook.ts → The outside-press fallback where the browser has no `closedby`
├── utils/                            → Bounds, the width a drag resolves to, the keyboard action, the surface styles, the drag session
│
├── PinnedSidePanel/                  → Private delegate (no barrel): always-visible aside, optional portal, zero effects
│   ├── PinnedSidePanel.component.tsx
│   └── PinnedSidePanel.types.ts      → children, portalContainer?, position, resizeHandle?, size, width?
│
├── DialogSidePanel/                  → Private delegate (no barrel): native dialog lifecycle, close-event forwarding, close on unmount
│   ├── DialogSidePanel.component.tsx
│   └── DialogSidePanel.types.ts      → children, isLightDismiss, isOpen, onClose?, position, resizeHandle?, shouldShowOverlay, size, width?
│
├── SidePanelHeader/                  → Top section with actions slot
│   ├── index.ts
│   ├── SidePanelHeader.component.tsx
│   ├── SidePanelHeader.types.ts     → extends div + actions?: ReactNode
│   └── SidePanelHeader.stylex.ts
│
├── SidePanelHeaderToolbar/           → Reusable pin + close buttons for drawer headers
│   ├── index.ts
│   ├── SidePanelHeaderToolbar.component.tsx
│   └── SidePanelHeaderToolbar.types.ts → isPinned, onClose, onTogglePin?
│
├── SidePanelResizeHandle/            → ARIA window splitter on the panel's inner edge
│   ├── index.ts
│   ├── SidePanelResizeHandle.component.tsx
│   ├── SidePanelResizeHandle.types.ts → onWidthChange, onWidthCommit?, position, width
│   └── SidePanelResizeHandle.stylex.ts
│
├── SidePanelTitle/                   → h1–h6 heading (h2 by default) with optional icon
│   ├── index.ts
│   ├── SidePanelTitle.component.tsx
│   ├── SidePanelTitle.types.ts      → extends h2 + icon?: ReactNode, level?: TitleLevel, customStylex?: StyleXStyles
│   └── SidePanelTitle.stylex.ts
│
├── SidePanelBody/                    → Scrollable main content area
│   ├── index.ts
│   ├── SidePanelBody.component.tsx
│   ├── SidePanelBody.types.ts       → extends div
│   └── SidePanelBody.stylex.ts
│
├── SidePanelFooter/                  → Bottom section with top border
│   ├── index.ts
│   ├── SidePanelFooter.component.tsx
│   ├── SidePanelFooter.types.ts     → extends div
│   └── SidePanelFooter.stylex.ts
│
├── SidePanelSection/                 → Section container (uses shared drawerSection tokens)
│   ├── index.ts
│   ├── SidePanelSection.component.tsx
│   ├── SidePanelSection.types.ts    → extends div
│   └── SidePanelSection.stylex.ts
│
├── SidePanelSectionHeader/           → Section header with title + toolbar slot
│   ├── index.ts
│   ├── SidePanelSectionHeader.component.tsx
│   ├── SidePanelSectionHeader.types.ts → extends div + title: string, toolbar?: ReactNode
│   └── SidePanelSectionHeader.stylex.ts
│
├── SidePanelSectionMain/             → Section main content area
│   ├── index.ts
│   ├── SidePanelSectionMain.component.tsx
│   ├── SidePanelSectionMain.types.ts → extends div
│   └── SidePanelSectionMain.stylex.ts
│
└── SidePanelSectionOverlay/          → Blur overlay for inactive sections
    ├── index.ts
    ├── SidePanelSectionOverlay.component.tsx
    ├── SidePanelSectionOverlay.types.ts → children + isOpen: boolean
    └── SidePanelSectionOverlay.stylex.ts
```

## Dependencies

```mermaid
graph LR
  SidePanel --> SidePanel.types
  SidePanel --> PinnedSidePanel
  SidePanel --> DialogSidePanel
  SidePanel --> SidePanelResizeHandle
  SidePanelResizeHandle --> useSidePanelResize
  useSidePanelResize --> useViewportWidth

  PinnedSidePanel --> SidePanel.stylex
  PinnedSidePanel --> ReactDOM["createPortal (react-dom)"]
  DialogSidePanel --> SidePanel.stylex
  DialogSidePanel --> useCloseDialogOnUnmount
  DialogSidePanel --> useSidePanelLightDismiss

  SidePanel.stylex --> base.stylex
  SidePanel.stylex --> colors.stylex

  SidePanelHeaderToolbar --> Button
  SidePanelHeaderToolbar --> Icons["PinIcon / PinOffIcon / MenuCloseIcon"]

  SidePanelHeader --> SidePanelHeader.stylex
  SidePanelHeader.stylex --> base.stylex
  SidePanelHeader.stylex --> colors.stylex

  SidePanelTitle --> SidePanelTitle.stylex
  SidePanelTitle.stylex --> base.stylex
  SidePanelTitle.stylex --> colors.stylex

  DialogSidePanel --> SidePanelName.context
  PinnedSidePanel --> SidePanelName.context
  SidePanelBody --> SidePanelName.context
  SidePanelBody --> useIsOverflowing
  SidePanelBody --> SidePanelBody.stylex
  SidePanelBody.stylex --> colors.stylex

  SidePanelFooter --> SidePanelFooter.stylex
  SidePanelFooter.stylex --> base.stylex
  SidePanelFooter.stylex --> colors.stylex

  SidePanelSection --> SidePanelSection.stylex
  SidePanelSection.stylex --> drawerSection.stylex

  SidePanelSectionHeader --> SidePanelSectionHeader.stylex
  SidePanelSectionHeader.stylex --> drawerSection.stylex

  SidePanelSectionMain --> SidePanelSectionMain.stylex
  SidePanelSectionMain.stylex --> drawerSection.stylex

  SidePanelSectionOverlay --> SidePanelSectionOverlay.stylex
  SidePanelSectionOverlay.stylex --> base.stylex
```

## Render Flow

```mermaid
graph TD
  A[Destructure props with defaults] --> D{isPinned?}

  D -- Yes --> E["PinnedSidePanel: aside, no backdrop, pinned (display and transform held)"]
  E --> F{portalContainer?}
  F -- Yes --> G[createPortal into container]
  F -- No --> H[Return aside directly]

  D -- No --> I["DialogSidePanel: dialog + panelStyles from shouldShowOverlay"]
  I --> J{isOpen?}
  J -- Yes --> K{shouldShowOverlay?}
  K -- Yes --> L["dialog.showModal()"]
  K -- No --> M["dialog.show()"]
  J -- No --> N["dialog.close()"]

  I --> O["Listen for native close event (ESC key, light dismiss)"]
  O --> P["Call onClose callback"]
  I --> Q{isLightDismiss?}
  Q -- Yes --> R["closedby='any'; without native closedby, useSidePanelLightDismiss fires cancel, then dialog.close() unless prevented"]
  R --> O
  I --> S["Unmounts while open: useCloseDialogOnUnmount calls dialog.close(), onClose does not run"]
```

Switching to pinned mode unmounts `DialogSidePanel`, as does a parent that
removes an open panel. Removing a `<dialog>` from the document does not close
it: no `close` event fires and the focus does not go back to the opener. So
`useCloseDialogOnUnmount` calls `dialog.close()` just before the element leaves,
and keeps the `close` event of that from every other listener. `onClose` does
not run on the pin toggle or on a removal.

## Props

`SidePanelProps` extends `ComponentPropsWithoutRef<'dialog'>` plus:

| Prop                | Type                     | Default   |
| ------------------- | ------------------------ | --------- |
| `children`          | `ReactNode`              | —         |
| `isLightDismiss`    | `boolean`                | `false`   |
| `isOpen`            | `boolean`                | —         |
| `isPinned`          | `boolean`                | —         |
| `onClose`           | `() => void`             | —         |
| `portalContainer`   | `RefObject<HTMLElement>` | —         |
| `position`          | `SidePanelPosition`      | `'right'` |
| `shouldShowOverlay` | `boolean`                | `true`    |
| `size`              | `SidePanelSize`          | `'md'`    |

### Variant Enums

| Type                | Values                                                                |
| ------------------- | --------------------------------------------------------------------- |
| `SidePanelPosition` | `left`, `right`                                                       |
| `SidePanelSize`     | `rail` (72px), `xs` (256px), `sm` (320px), `md` (416px), `lg` (512px) |

## Style Composition

Layout, position and size styles are local to `SidePanel.stylex.ts`. The one
shared piece is the **surface**: both delegates compose
`surfaceStyles.glassPanel` (blur + translucent fill) ahead of
`sidePanelStyles.base`, the same recipe `TableActionsPopover` uses — so a menu
floating over the grid and the drawer beside it cannot drift into different
materials. `base` therefore declares no `backdropFilter`/`backgroundColor` of its
own; the recipe must stay first in the `stylex.props` call so the panel's own
styles can still override it.

```mermaid
graph LR
  subgraph "sidePanelStyles"
    sp_base["base"]
    sp_pinned["pinned"]
    sp_backdrop["withBackdrop"]
    sp_nobackdrop["withoutBackdrop"]
    sp_content["content"]
    sp_position["position"]
    sp_size["size"]
  end

  subgraph "SidePanel.stylex.ts (local)"
    baseDialog["baseStyles.dialog"]
    pinnedStyle["baseStyles.pinned"]
    backdropStyle["baseStyles.withBackdrop"]
    noBackdropStyle["baseStyles.withoutBackdrop"]
    contentStyle["baseStyles.content"]
    positionVars["positionVariants"]
    sizeVars["sizeVariants"]
  end

  sp_base --- baseDialog
  sp_pinned --- pinnedStyle
  sp_backdrop --- backdropStyle
  sp_nobackdrop --- noBackdropStyle
  sp_content --- contentStyle
  sp_position --- positionVars
  sp_size --- sizeVars
```

**Key behaviors**:

- **Glass surface** from the shared `surfaceStyles.glassPanel` recipe
- **Fixed positioning** with `height: 100dvh`, slides in/out via `translateX`
  while the native dialog is `[open]` (see below). `dvh` follows a mobile
  browser's toolbar, so the panel's bottom is never under it
- **Scroll containment**, the same as `Modal`: the dialog is
  `overscroll-behavior: contain`, and its `::backdrop` is `overflow: hidden`
  plus `overscroll-behavior: contain`, so a wheel over the backdrop or past the
  end of `SidePanelBody` does not scroll the page. The backdrop needs the
  `overflow` to be a scroll container at all; without it, `overscroll-behavior`
  does nothing there. `pinned` resets the dialog's containment to `auto`, because
  a pinned panel sits in the page and does not own its scroll
- **Viewport cap**: a dialog panel is `box-sizing: border-box` with
  `max-width: 100%` of the viewport it is fixed to, so neither a `size` preset
  nor a resized width — the `resized` clamp's 320px floor included — runs past
  a screen narrower than it. Wider screens paint the preset unchanged. `pinned`
  gets no cap, because the layout it sits in constrains it
- **Pinned mode** switches to `position: relative` with `flexShrink: 0`
- **Native `::backdrop`** styled with overlay color or transparent
- **Container query** enabled: `containerName: 'side-panel'`
- **Rail size** provides a compact pinned navigation panel for consumers that
  rely on icon-only interactive controls.

## A closed dialog is not painted, and the slide follows `[open]`

The dialog surface is `display: none` unless the `<dialog>` carries the native
`open` attribute, so a closed panel has nothing in the tab order and nothing in
the accessibility tree. Its transform follows the same attribute: off its edge by
default, `translateX(0)` while `[open]`, and an `@starting-style` that starts it
off the edge again. That entry style is why a panel mounted with `isOpen`
already true slides in. A class keyed on `isOpen` would be painted from the
first frame, so the browser would see no change and run no transition.

The styles read the attribute and not the `isOpen` prop because the two can
disagree. Escape closes the native dialog before the consumer has re-rendered,
and a consumer that ignores `onClose` never re-renders at all. Keyed on the
attribute, the panel is hidden as soon as the browser closes it.

The exit slide still plays because `display` and `overlay` transition with
`allow-discrete`: the dialog stays painted, and in the top layer, until the
transform has finished. A browser that does not transition `display` closes the
panel without the slide. The transition is written as the shorthand, with
`allow-discrete` on its last two entries, because StyleX's `valid-styles`
rejects the `transitionBehavior` property. A browser that cannot parse the
keyword drops the whole declaration and loses nothing by it: such a browser has
no `@starting-style` and no discrete `display` transition either, so it would
slide in neither direction. The whole transition sits under
`@media (prefers-reduced-motion: no-preference)`, so under `reduce` the panel
opens and closes at once.

The pinned surface is an `<aside>` with no `open` attribute, so `pinned`
declares `display: flex` and `transform: translateX(0)` itself and overrides
both.

## An outside press closes the panel only when it asks to

`isLightDismiss` is off by default, so a panel that does not set it still closes
only on Escape and its close button. Set, a dialog panel renders
`closedby="any"` and the browser closes it on a press outside. A browser with no
`closedby` gets `useSidePanelLightDismiss` instead: a capture-phase
`pointerdown`/`pointerup` pair on the document that acts when both land outside
the dialog. It does what the browser does: it dispatches a cancelable `cancel`,
then calls `close()` unless that was prevented. So an `onCancel` that calls
`preventDefault()` keeps the panel open on both paths. Both paths end in the
native `close` event, so `onClose` runs exactly as it does for Escape.

`closedby="any"` also makes Escape close a panel shown without an overlay. The
fallback matches that with a capture-phase `keydown` listener, added only when
the panel has no overlay, since the browser handles Escape on a modal dialog by
itself. The listener waits a task before it decides, so a handler anywhere in
the dispatch that prevents the key keeps the panel open, and one that only stops
propagation does not, as on the native path. Without `isLightDismiss`, Escape
does not close a panel without an overlay on either path.

The browser sends a light dismiss or Escape only to the dialog on top, and the
fallback has to do the same without seeing the browser's list of open dialogs.
While it is attached, a `MutationObserver` on the document records every other
`<dialog>` whose `open` attribute changes, and forgets any that has left the
document, since an unmounted dialog keeps `open`. The panel takes a press or
Escape only while none of those is open, so a `Modal` or a second panel opened
over it gets the event instead. The check runs when the press is released and when
Escape is pressed. By the time the deferred Escape decision runs, Escape may
already have closed the modal on top.

Outside means what the browser takes it to mean. A target that is not the dialog
and not inside it is outside. The dialog itself is the target for its backdrop
and for its own padding alike, so for that target the pointer position against
the dialog's rectangle decides (`isPointOutsideRect`). A drag that starts inside
and is released outside keeps the panel open, which is what Chromium's native
path does too. A pinned panel takes no light dismiss. Why a boolean and not
`closedby` itself is
[ADR-170](../../../../../docs/decisions/ADR-170-a-dialog-side-panel-opts-into-light-dismiss-with-a-boolean.md).

## Sub-Components

| Component                 | HTML Element | Extra Props                            | Key Styles                                                      |
| ------------------------- | ------------ | -------------------------------------- | --------------------------------------------------------------- |
| `SidePanelHeader`         | `div`        | `actions?: ReactNode`                  | `padding: lg`, bottom border, flex row with actions             |
| `SidePanelHeaderToolbar`  | fragment     | `isPinned`, `onClose`, `onTogglePin?`  | No styles — composes Button + Icons                             |
| `SidePanelTitle`          | `h1`–`h6`    | `icon?`, `level?`, `customStylex?`     | `fontSize: xl`, `fontWeight: semibold`, flex with icon          |
| `SidePanelBody`           | `div`        | —                                      | `flex: 1`, `overflowY: auto`, thin scrollbar                    |
| `SidePanelFooter`         | `div`        | —                                      | `padding: sm`, top border, flex row                             |
| `SidePanelSection`        | `div`        | —                                      | Uses shared `drawerSectionStyles.container`                     |
| `SidePanelSectionHeader`  | `div`        | `title: string`, `toolbar?: ReactNode` | Uses shared `drawerSectionStyles` (headerRow + headerTitle)     |
| `SidePanelSectionMain`    | `div`        | —                                      | Uses shared `drawerSectionStyles.sectionMain`                   |
| `SidePanelSectionOverlay` | `div`        | `isOpen: boolean`                      | Blur overlay (`backdropFilter: blur(4px)`), absolute positioned |

### Intended Composition

```mermaid
graph TD
  SidePanel --> SidePanelHeader
  SidePanel --> SidePanelBody
  SidePanel --> SidePanelFooter

  SidePanelHeader --> SidePanelHeaderToolbar
  SidePanelHeader --> SidePanelTitle

  SidePanelBody --> SidePanelSectionOverlay
  SidePanelSectionOverlay --> SidePanelSection
  SidePanelSection --> SidePanelSectionHeader
  SidePanelSection --> SidePanelSectionMain
```

## Consumers

Used heavily in Table settings drawers:

- `App.tsx` — demo usage with Header/Body/Footer/Title
- `AppNavigation` — left sidebar navigation, always pinned, with compact/full
  states
- `ColumnSettingsDrawer` — FilterSection, PinningSection, GeneralSection, SortingSection
- `TableSettingsDrawer` — SortingSection, GeneralSettingsSection, AddSortSection, ActiveSortList, ColumnOrderSection

## Keyboard access to a long body

The keys that scroll act on the focused element, and the body is a sibling of
the header and footer. So while `useIsOverflowing` says its content is taller
than its box, `SidePanelBody` is a tab stop: `tabIndex={0}` and `role='group'`,
with the panel's name from `SidePanelNameContext`. Both delegates provide that
name, the pinned one with its default label. A panel without a name leaves the
group without one, so the table's and the charts' settings drawers pass their
header's title as `aria-label`.

`Modal` uses `useHasOverflowed`, which stays `true` and watches the box only. A
modal's body grows with its content; the panel's body has a fixed height, so
here the content is watched too. The tab stop goes away when the content fits
again, but not while the body has the focus, which would be lost with it.

## The panel resizes, and the width belongs to whoever opened it

`SidePanel` owns the gesture and not the number. `isResizable` puts
`SidePanelResizeHandle` on the panel's inner edge — left of a right-hand panel,
right of a left-hand one — and the consumer says how wide the panel is through
`width`, which overrides the `size` variant.

**The handle speaks for the width the panel paints, not the width it was told.**
`useSidePanelHostWidth` measures the host element and that measurement wins: a
panel that has never been resized carries no `width` at all and paints from its
`size` variant, and a panel handed a stored width wider than the CSS ceiling
paints the ceiling. Starting a gesture from either declared value would snap the
edge on the first move. It measures `offsetWidth` rather than `clientWidth`
because the panel has a border and the width written back is a border-box one.

**The grab strip sits inside the panel, and it has to.** Both delegates set
`overflow: hidden` on the panel element, which is also the handle's containing
block — so a strip straddling the edge with a negative offset is clipped to half
its declared width, indicator included. The strip starts at the panel's inner
edge instead, and each position variant places the indicator on that edge. The imperative half
of the gesture is `startHorizontalDragSession`, shared with the column splitter —
the frame throttling, the `AbortController` teardown and the document's drag
cursor were written twice before.

The two callbacks are the point of the split. `onWidthChange` fires once per
animation frame while the pointer moves, and `onWidthCommit` fires once the
gesture ends, so a consumer can hold the live width somewhere cheap and persist
only the settled one. That is what the Table drawers do: the meta store on every
frame, the UI-flags cookie once
([ADR-114](../../../../../docs/decisions/ADR-114-the-settings-panel-takes-the-shape-the-reader-gives-it.md)).

**A double-click puts the width back, and putting it back means clearing it.**
`onWidthReset` fires on a double-click of the splitter, and the consumer answers
by dropping the width it stored rather than by writing a number. That is what
makes the panel paint from its `size` variant again — a reset that wrote
`SIDE_PANEL_MIN_WIDTH` would leave every panel at the band's floor regardless of
the size it was opened at, and the floor is not a default. The gesture mirrors
the column splitter, which resets by writing `undefined` into the column sizing
map for the same reason. A consumer that passes no `onWidthReset` gets no reset:
the handler returns before touching the event, so a double-click stays an
ordinary pair of clicks.

`Enter` on the focused splitter does the same thing, and that pairing is the
point rather than a convenience. The splitter is a focusable `separator` that
resizes on arrows and Home/End, so a reader who never touches a pointer can
reach a width they then have no way to undo — a reset available only to a
double-click is a capability the keyboard half cannot see. The key is `Enter`
because the column splitter already answers it there, and both go through the
same `onWidthReset`, so neither can drift from the other.

**The band is enforced twice, and both are load-bearing.** The gesture clamps to
`SIDE_PANEL_MIN_WIDTH`–`SIDE_PANEL_MAX_WIDTH_RATIO × viewport`, and the style
clamps again as `max(320px, min(<width>px, 90vw))` — because a width persisted on
a wide display is handed back on a narrow one, where the gesture has not run and
only the CSS stands between the panel and the far edge of the screen. Below the
floor the dialog's viewport cap wins over the clamp, so the panel fills the
screen rather than overflowing it.

**The splitter's accessible name is the consumer's to give.** It defaults to
the `sidePanel.resize` label — "Resize panel", the package's own noun — and
`resizeLabel` overrides it, the way the column splitter builds its label from
the `columnLabel` it is handed. A published component naming one consumer's use
of it ("settings panel") is the same mistake `.claude/rules/package-rationale.md`
governs in prose.

**The announced band never excludes the width being announced.**
`resolveSidePanelWidthBounds` takes `currentWidth` and floors its ceiling at it,
because the server renders with no viewport at all: `useViewportWidth` reports
`0` there, so a ceiling derived from the viewport alone would announce
`aria-valuemax` below `aria-valuenow` until hydration. The pointer session
resolves its bounds the same way, so keyboard and drag agree.

The handle is the ARIA window-splitter pattern: focusable, `role='separator'`
with `aria-valuenow`/`min`/`max`, arrows and Home/End on the keyboard. Its host
is a `<button>`, not a `<div>` with a `tabIndex` — the keyboard half is only
reachable if the splitter is in the tab order, and a native button is focusable
by construction rather than by attribute. What remains is the role itself, which
`useSemanticElements` and Sonar's `S6819` both read as an `<hr>` they could
substitute; `<hr>` can take neither focus nor a value, so both splitters in the
repo are named in `biome.jsonc` and the Sonar findings are accepted the same
way.

**Both surfaces render the handle after their content div, not before it.** It
is absolutely positioned, so where it paints does not depend on where it sits in
the DOM — but where it lands in the tab order does. As the panel's first
focusable descendant it took the initial focus a modal `<dialog>` gives when
nothing carries `autofocus`, so opening the drawer announced the splitter
instead of the first control in the header.
