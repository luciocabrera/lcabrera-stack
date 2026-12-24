---
'@lcabrera/ui': minor
---

`StatusBadgeTone`, the union of the tones a `StatusBadge` takes, is exported from the root and from `@lcabrera/ui/components/StatusBadge`. Code that maps its own statuses to a tone can name the type instead of writing `ComponentProps<typeof StatusBadge>['tone']`.

The README now says when `ConfirmDialog`'s `onConfirm` runs with `submit` set: in the confirm button's click handler, before the browser submits the form. A field of that form that `onConfirm` clears or changes is submitted with its new value, so read or change the value in the route's action, or set the field before the dialog opens. The behaviour itself is unchanged.
