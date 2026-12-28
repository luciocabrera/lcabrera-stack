# Modal Architecture

Controlled dialog using the native `<dialog>` element with `showModal()` / `close()`, animated backdrop, header, scrollable body, and optional footer.

## File Structure

```
Modal/
├── index.ts                  → Barrel export
├── Modal.component.tsx       → Native dialog wrapper
├── Modal.types.ts            → ModalProps
├── Modal.stylex.ts           → dialog frame/layout, backdrop, body, footer styles (glass surface via surfaceStyles.glass)
└── Modal.test.tsx            → Tests
```

## Dependencies

```mermaid
graph LR
  Modal --> AppBackground["AppBackground (shouldFillViewport=false)"]
  Modal --> AppDotted
  Modal --> Title
  Modal --> Button
  Modal --> MenuCloseIcon
  Modal --> ICON_SIZE_MD["ICON_SIZE_MD (constant)"]
  Modal --> useCloseDialogOnUnmount["useCloseDialogOnUnmount (hook)"]
  Modal --> useHasOverflowed["useHasOverflowed (hook)"]
  Modal --> Modal_stylex["Modal.stylex (modalStyles)"]
  Modal --> surfaces["design-system/tokens/surfaces.stylex (surfaceStyles.glass)"]
  Modal_stylex --> base_tokens["design-system/tokens/base.stylex"]
  Modal_stylex --> colors["design-system/tokens/colors.stylex"]
  surfaces --> colors
```

The glass surface (blur + translucent fill + gradient tint) is supplied by the
shared `surfaceStyles.glass` recipe, composed ahead of the dialog's own
frame/layout styles: `stylex.props(surfaceStyles.glass, modalStyles.dialog)`.
The gradient lives in the theme-invariant `glassGradientBackground` /
`glassGradientBackdrop` tokens (see `design-system/ARCHITECTURE.md`), so the
dialog and its `::backdrop` no longer inline a hardcoded gradient.

## Render Structure

```mermaid
graph TD
  Modal --> dialog["&lt;dialog&gt; (ref=dialogRef)"]
  dialog --> bg["AppBackground (shouldFillViewport=false → height 100%)"]
  bg --> dotted["AppDotted (dot-pattern surface, overflowY auto)"]
  dotted --> header{"title prop?"}
  header -->|yes| Header["Title → title text + ghost close Button"]
  header -->|no| skip1["(omitted)"]
  dotted --> body["div.body → children"]
  dotted --> footer{"footer prop?"}
  footer -->|yes| Footer["div.footer → footer content"]
  footer -->|no| skip2["(omitted)"]
```

## Open / Close Flow

```mermaid
graph TD
  A["isOpen prop changes"] --> B{"isOpen === true?"}
  B -->|yes| C{"dialog.open?"}
  C -->|no| D["dialog.showModal()  ← native top-layer + backdrop"]
  C -->|yes| E["(already open, no-op)"]
  B -->|no| F{"dialog.open?"}
  F -->|yes| G["dialog.close()"]
  F -->|no| H["(already closed, no-op)"]

  Esc["Esc keydown, not handled inside"] --> Prevent
  Cancel["native cancel event"] --> Prevent["preventDefault()"] --> onClose["onClose() callback"]
  NativeClose["native close event while isOpen is true"] --> Reopen["dialog.showModal()"] --> onClose
```

The component syncs both ways:

1. **Open/close effect** — syncs `isOpen` prop to `dialog.showModal()` / `dialog.close()`.
2. **`onCancel` and `onClose`** — turn the native `cancel` event (a back gesture, or Esc where the key did not reach the dialog) into a call to the `onClose` prop and leave the dialog open. If the browser closes the dialog anyway, it opens again before it calls `onClose()`. The browser fires `close` later than it closes, so one that arrives while the dialog is open again belongs to an earlier round and is ignored.

`useModalEscape` handles the Esc key before either. It listens on `window`, so anything inside the dialog can handle the key first, and it leaves Esc to an open popover. Left to the browser, Chromium closes a dialog without a cancelable event when Esc is pressed again with no click or key in between, and closes the dialogs under it in the same step.

Only the parent closes the modal, by changing `isOpen` or by removing it. The browser gives the focus back to the opener on `close()` alone, so `useCloseDialogOnUnmount` closes a dialog that is still open when it unmounts, and keeps the `close` event of that from `onClose`. A parent that asks a question first keeps the modal behind it.

## Layout Sections

| Section | Condition        | Styles                                       | Contents                        |
| ------- | ---------------- | -------------------------------------------- | ------------------------------- |
| Header  | `title` present  | `Title` component                            | title text + ghost close Button |
| Body    | always           | `padding.lg`, flex column, `overflowY: auto` | `children`                      |
| Footer  | `footer` present | `padding.lg`, border-top, flex-end           | `footer` slot (ReactNode)       |

The body is a **flex column**, not a wrapping row. Plain content stacks and the
body scrolls when it overflows; a single child that asks for `flex: 1 1 auto`
instead receives the whole body height and may run its own scroll region. That
second mode is what `Form` uses (`Form/ARCHITECTURE.md` → Layout): a form's
footer lives inside its `<form>` element, so it can only stay pinned if the
scrolling happens _below_ the modal body rather than at it.

Its scrollbar gutter is reserved on **both** edges
(`scrollbarGutter: stable both-edges`), so content keeps its width whether or
not the bar is showing _and_ stays centred — reserving one edge only trades a
reflow for permanently off-centre content.

`padding.lg` is tuned for plain content. A child that carries its own
edge-to-edge chrome — a standalone `Tabs`, whose panels bring their own inline
padding and gutter — should zero the inline half via `bodyStylex` rather than
stack two insets. Keep the block padding, or the strip collides with the title
rule and the footer sits on the bottom edge.

A `Form` brings **no** inline inset, whether its root holds a tab group or
not: its tab strip, fields and footer start on the body's content edge, and its
focus rings borrow `spacing.xxs` of the body's inline padding. Keep the inline
padding for it (`Form/ARCHITECTURE.md` → Layout states the same contract from
the form's side).

A child that takes the body's full height, which every `Form` does, should zero
the **gutter** through the same prop (`scrollbarGutter: 'auto'`). A reservation
costs its inline space whether or not a bar ever appears, so a body that can
never scroll — because its child took the full height — is otherwise paying for
one twice over.

## Sizing

| Constraint  | Value              |
| ----------- | ------------------ |
| `width`     | `min(90vw, 520px)` |
| `maxHeight` | `min(85vh, 600px)` |

The dialog **hugs its content** vertically — `maxHeight` is a cap, not a fixed height. `AppBackground` inside the dialog must keep `shouldFillViewport={false}`: its default `100vh` height would make the children taller than the dialog and produce a phantom scrollbar.

An open dialog is a **grid with one `minmax(0, 1fr)` row**. That row is what gives `AppBackground`'s `height: 100%` a definite height once the content is taller than the cap. A block dialog has no definite height there, so the wrappers grow with the content and the dialog itself scrolls, title included. The `display` applies only under `[open]`; without that condition a closed dialog would be drawn on the page.

The interior is a flex column (via `AppDotted`): the body has `flex: 1 1 auto` + `minHeight: 0`, so it absorbs any spare height (pushing the footer to the bottom edge) and scrolls internally when content exceeds the cap, while the header and footer (`flexShrink: 0`) stay pinned. To get a constant-size modal instead of content-hugging, change the dialog's `maxHeight` to `height` — the body/footer distribution handles both cases.

## Keyboard Access to a Tall Body

With the focus in the footer, the arrow keys do not scroll the body. Once `useHasOverflowed` has seen the body overflow, it becomes a tab stop: `tabIndex={0}` and `role='group'`, named as the dialog is. A body that fits gets none of these, so a short dialog keeps its tab order.

## Usage Pattern

```tsx
<Modal
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title='Confirm Action'
  footer={
    <>
      <Button variant='outline' onClick={() => setIsOpen(false)}>
        Cancel
      </Button>
      <Button variant='primary' onClick={handleConfirm}>
        Confirm
      </Button>
    </>
  }
>
  <p>Are you sure?</p>
</Modal>
```
