---
'@lcabrera/ui': minor
---

`ConfirmDialog` is exported from `@lcabrera/ui/components/ConfirmDialog`. It focuses Cancel when it opens, so pressing Enter does not confirm a destructive action.

`Modal` now works on a page without the package's `ThemeProvider`: its background then applies no theme and keeps the tokens an ancestor set. The dialog is named by its `title`, or by a new `aria-label` prop when it has none. A new `initialFocusRef` prop chooses the element that gets focus when it opens. Scrolling inside the dialog or over its backdrop no longer scrolls the page behind it, in browsers that apply `overscroll-behavior` to containers that cannot scroll.

`AppBackground` outside a `ThemeProvider` renders with no theme where it used to throw.

`Button` accepts a `ref` to its `<button>`, and so does each action of `ActionButtons`.
