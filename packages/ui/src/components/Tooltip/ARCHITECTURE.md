# Tooltip Component Architecture

## Overview

The Tooltip component provides hover and focus driven contextual help using the
native Popover API (`popover='manual'`) with StyleX-based styling and a
positioned arrow that tracks trigger alignment.

It is implemented as an uncontrolled UI primitive: a thin shell owning local
state (visibility, arrow offset), refs, and show/hide orchestration, composing
two private delegates that own their rendering:

- `TooltipTrigger` — the anchored trigger span with interaction semantics.
- `TooltipContent` — the anchored popover surface with placement + arrow.

## File Structure

```
Tooltip/
├── index.ts                            -> Barrel export: Tooltip
├── Tooltip.component.tsx               -> Thin shell: state, refs, show/hide orchestration
├── Tooltip.types.ts                    -> TooltipProps, TooltipPlacement, ArrowOffsetParams
├── Tooltip.constants.ts                -> TRANSITION_DURATION_MS, HALF_ARROW
├── ARCHITECTURE.md                     -> This documentation
├── TooltipTrigger/                     -> Private trigger delegate
│   ├── TooltipTrigger.component.tsx    -> Trigger span: hover/focus/touch/keyboard wiring
│   ├── TooltipTrigger.types.ts         -> TooltipTriggerProps
│   ├── TooltipTrigger.stylex.ts        -> Anchor-name trigger style
│   └── utils/
│       └── getIsNativeInteractiveElement.util.ts -> Native-interactive child detection
├── TooltipContent/                     -> Private popover delegate
│   ├── TooltipContent.component.tsx    -> Popover surface + arrow + content render
│   ├── TooltipContent.types.ts         -> TooltipContentProps
│   ├── TooltipContent.constants.ts     -> ARROW_STYLES placement map
│   ├── TooltipContent.stylex.ts        -> Popover, placement, and arrow styles
│   └── utils/
│       └── getArrowStyle.util.ts       -> Maps placement to dynamic arrow style
└── utils/
    ├── index.ts                        -> Utility barrel export
    └── getArrowOffset.util.ts          -> Computes arrow position from geometry
```

Each `*.component.tsx`, `*.util.ts` has a colocated test file (omitted above).
The delegates are private: no `index.ts`, imported via direct file paths
(ADR-007 rule 3).

## Dependencies

```mermaid
graph LR
  Tooltip --> Tooltip.types
  Tooltip --> Tooltip.constants
  Tooltip --> TooltipTrigger
  Tooltip --> TooltipContent
  Tooltip --> getArrowOffset

  TooltipTrigger --> TooltipTrigger.types
  TooltipTrigger --> TooltipTrigger.stylex
  TooltipTrigger --> getIsNativeInteractiveElement

  TooltipContent --> TooltipContent.types
  TooltipContent --> TooltipContent.constants
  TooltipContent --> TooltipContent.stylex
  TooltipContent --> getArrowStyle

  TooltipContent.types --> Tooltip.types
  TooltipContent.constants --> TooltipContent.stylex

  getArrowOffset --> Tooltip.types
  getArrowOffset --> Tooltip.constants

  getArrowStyle --> Tooltip.types
  getArrowStyle --> TooltipContent.stylex

  TooltipTrigger.stylex --> base.stylex
  TooltipContent.stylex --> base.stylex
  TooltipContent.stylex --> colors.stylex
```

## Public API

`TooltipProps`:

| Prop | Type | Default | Description |
| ----------- | ----------- | -------- | ----------------------- | -------- | ------- | --------------------------- |
| `children` | `ReactNode` | - | Trigger element content |
| `content` | `ReactNode` | - | Tooltip body content |
| `isChildInteractive` | `boolean` | `false` | Set when `children` is a component that renders a link, a button or a field, so that the trigger adds no tab stop or button role around it |
| `isOpen` | `boolean` | - | Set by a container that takes focus for the trigger and is named by the same text: shown while true or hovered; the trigger takes no role, tab stop or description, and the tooltip is hidden from assistive technology |
| `placement` | `'top'      | 'bottom' | 'left'                  | 'right'` | `'top'` | Preferred tooltip placement |

The component also exports `TooltipPlacement` for reuse by consumers.

## Internal State and Refs

The `Tooltip` shell owns the following runtime state:

- `isVisible`: controls fade/slide transition classes (passed to `TooltipContent`),
  which `isOpen` also turns on. An effect runs the trigger's own show when
  `isOpen` turns true, measuring the arrow, and its own hide when it turns
  false. A hover that ends while `isOpen` is true clears `isVisible` but leaves
  the popover shown, so the later close still fades.
- `arrowOffset`: optional computed pixel offset to align arrow to trigger center.

The shell owns these refs and passes them to the delegates as `ref` props
(React 19 ref-as-prop, no `forwardRef`):

- `triggerRef`: DOM reference for anchor geometry (`getBoundingClientRect`), wired into `TooltipTrigger`.
- `tooltipRef`: DOM reference for Popover API calls (`showPopover/hidePopover`), wired into `TooltipContent`.
- `hideTimeoutRef`: timeout id used to defer hide until transition completes; a
  new hide clears the one pending.
- `isShownRef`: whether the shell last showed or hid the popover. A show runs
  only when it is false and a hide only when it is true, because hover, focus
  and `isOpen` can reach the same popover in either order, and the first
  browsers to ship popovers throw on a repeated `showPopover()` or
  `hidePopover()`.

## Render Structure

```mermaid
graph TD
  Root[Tooltip shell]
  Trigger[TooltipTrigger span trigger]
  Popover[TooltipContent div role='tooltip' popover='manual']
  Arrow[span arrow]
  Content[content]

  Root --> Trigger
  Root --> Popover
  Popover --> Arrow
  Popover --> Content
```

### TooltipTrigger Delegate

Renders a `span` with:

- `aria-describedby={id}` for accessibility linkage.
- Conditional interactive semantics (`role='button'`, `tabIndex={0}`) when the child is not interactive itself. A native element is recognized by its tag (`getIsNativeInteractiveElement`); for a component the tag is unknown, so the caller passes `isChildInteractive`, as `NavLink` does.
- Mouse/focus handlers (`onMouseEnter`, `onMouseLeave`, `onFocus`, `onBlur`) delegating to the shell's `onShow`/`onHide` callbacks.
- Keyboard handlers: `Escape` hides, whatever has the focus. `Enter`/`Space` show, only when trigger semantics are applied and the span itself has the focus. A key pressed on a control inside the span is left to that control.
- Touch handlers (`onTouchStart` show, `onTouchEnd` hide).
- `popoverTarget={id}` and anchor style data for placement support.

`TooltipTriggerProps`: `anchorName`, `children`, `id`, `isChildInteractive`, `onHide`, `onShow`, `ref`.

### TooltipContent Delegate

Renders a `div` with:

- `id={id}` generated by the shell via `useId()`.
- `popover='manual'` for explicit open/close control.
- `role='tooltip'` for semantics.
- Placement style (`top`, `bottom`, `left`, `right`).
- Visibility style toggled by `isVisible`.
- The arrow `span` with placement base style (`ARROW_STYLES`) plus the dynamic offset style (`getArrowStyle`) once `arrowOffset` is measured.

`TooltipContentProps`: `anchorName`, `arrowOffset?`, `children`, `id`, `isVisible`, `placement`, `ref`.

## Interaction Flow

```mermaid
sequenceDiagram
  participant U as User
  participant T as Trigger
  participant C as Tooltip component
  participant P as Popover element

  U->>T: mouseenter/focus
  T->>C: handleShow()
  C->>C: clearTimeout(hideTimeoutRef)
  C->>P: showPopover() unless shown
  C->>C: requestAnimationFrame()
  C->>C: setIsVisible(true)
  C->>C: measure trigger + tooltip rects
  C->>C: compute arrowOffset

  U->>T: mouseleave/blur
  T->>C: handleHide()
  C->>C: setIsVisible(false)
  C->>C: clearTimeout + setTimeout(TRANSITION_DURATION_MS)
  C->>P: hidePopover() after transition, if shown
```

## Arrow Positioning Strategy

Arrow alignment is computed from geometry each time the tooltip opens.

1. Determine axis by placement:
   - Vertical placements (`top`, `bottom`) use horizontal axis.
   - Horizontal placements (`left`, `right`) use vertical axis.
2. Compute trigger center on the chosen axis.
3. Compute offset:

$$
arrowOffset = triggerCenter - tooltipStart - halfArrow
$$

4. Apply placement-aware style:
   - `top/bottom` -> `arrowPositionHorizontal(offset)`.
   - `left/right` -> `arrowPositionVertical(offset)`.

## Styling Model

Tooltip styling is fully StyleX-driven and tokenized, split per delegate
(`TooltipTrigger.stylex.ts`, `TooltipContent.stylex.ts`):

- Trigger styles use `anchorName` to bind tooltip anchoring.
- Tooltip surface uses elevated tokens (blur, shadow, border, radius, typography).
- Visibility transition uses opacity + transform.
- Placement styles provide `positionArea` and axis-specific slide transforms.
- Arrow is a rotated square (`45deg`) with per-placement base offsets.

### Arrow border

The arrow carries the surface's own `borderPrimary` outline, so the border runs
around the tip instead of stopping at the tooltip box. Only the **two edges that
end up outside** are bordered — the other two are buried under the body, where a
line would show through as a seam. `rotate(45deg)` turns clockwise, so:

| Placement | Arrow points | Outward corner | Bordered edges |
| --------- | ------------ | -------------- | -------------- |
| `top`     | down         | bottom-right   | bottom, right  |
| `bottom`  | up           | top-left       | top, left      |
| `left`    | right        | top-right      | top, right     |
| `right`   | left         | bottom-left    | bottom, left   |

Two things here are load-bearing, and both are silent when broken:

- The widths are **physical**, not logical. The rotation is physical and does not
  flip under RTL, so `borderInline*` would move the border to the wrong edges
  while the arrow kept its shape.
- The base style zeroes the four widths **individually** rather than with the
  `borderWidth` shorthand. StyleX expands that shorthand to the _logical_
  longhands, which are different property keys — so a placement's
  `borderRightWidth` would not override it, both declarations would ship, and
  the winner would come down to stylesheet order.

`TooltipContent.test.tsx` pins this by counting how many of the base zero-width
classes a placement _replaces_: it must be exactly two. Both mistakes above move
that count.

Important constants:

- `TRANSITION_DURATION_MS = 150`.
- Arrow size source of truth is token-driven (`tooltip.arrowSize`).
- `HALF_ARROW` is derived from the local constant used in offset math.

## Accessibility

Current accessibility support includes:

- `role='tooltip'` on the content node.
- `aria-describedby` from trigger to tooltip id.
- Keyboard parity via focus/blur plus `Enter`/`Space` and `Escape` handling.
- Touch parity via `onTouchStart` and `onTouchEnd`.

## Usage Notes

- Best for short helper text or compact rich content.
- The trigger should remain an inline element or inline-flex compatible element.
- Tooltip visibility is controlled internally; consumers pass content only.

## Known Tradeoffs

- Arrow offset is measured on open, so dynamic trigger size changes during an
  open state are not continuously tracked.
- Hide uses timeout synchronization with transition duration, which requires
  keeping style transition timing and `TRANSITION_DURATION_MS` in sync.

## Current Consumers

- Used by Button and NavLink to render optional help text (`tooltipContent` +
  `tooltipPlacement`).
