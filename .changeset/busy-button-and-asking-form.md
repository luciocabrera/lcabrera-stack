---
'@lcabrera/ui': minor
---

- A `Button` with `isBusy` keeps the focus. It takes `aria-disabled` instead of `disabled`, and ignores a press and Enter, so a busy submit button does not send its form. A test that looks for `disabled` on a busy button has to look for `aria-disabled`. The buttons of a `Form` do the same while it is sent.
- `useConfirmedAction` also gives `formProps`, for a form that asks however it is sent, and `isReady`, to disable the form's other submit buttons until it can ask.
- The button of `useConfirmedAction` that asks and submits is `disabled` until the page has hydrated. Before, Enter in a form with one text field sent it without a question in that time.
- Two icons join the set: `PaidIcon` and `WalkInIcon`.
