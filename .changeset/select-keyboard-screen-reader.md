---
'@lcabrera/ui': minor
---

`VirtualSelect` and `VirtualList` work with a keyboard and a screen reader, and
every form field announces its error.

**Breaking for selectors by role.** A list row was a `button` in a single select
and a `checkbox` in a multi select. Both are now an `option` with
`aria-selected`. A test that finds one needs the new role:

```ts
// before
screen.getByRole('button', { name: 'Shipped' });
// after
screen.getByRole('option', { name: 'Shipped' });
```

Three more queries can change. The search box has the role `combobox` and is no
longer inside the element with the role `listbox`. A select in a form is named by
its field's label, so `getByRole('button', { name: 'Select...' })` becomes
`getByRole('button', { name: 'Status' })`; its value is its description. A
standalone `VirtualList` has the role `listbox`.

- Arrow keys, Home, End, Enter and Escape work in the list, including a long one
  that renders only part of its rows. Closing returns the focus to the trigger.
  Delete or Backspace on the trigger clears a single value.
- Opening a select with a mouse or the keyboard focuses its search box. Opening it
  with a finger does not.
- A click on a form label focuses its select.
- `VirtualSelect` takes `id`, `aria-labelledby`, `aria-describedby` and
  `aria-invalid`, for a label and an error drawn outside it.
- Every form field sets `aria-invalid`, and `aria-describedby` points at its error
  or its description. `renderField` receives that id as `describedBy`.
- A select no longer closes when something beside it scrolls. Only a scroll that
  moves its trigger closes it.
- `Tag` takes a `labelId`.
- The translations gain `select.listLabel`, the name of a list without a label. An
  app that types its own texts as `Translations` adds it.
