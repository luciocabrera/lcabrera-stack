---
'@lcabrera/ui': minor
---

Export `Checkbox` from the package root and from
`@lcabrera/ui/components/Checkbox`. It keeps its props (`isChecked`,
`isDisabled`, `isReadOnly`, `onChange`, `dataTestId`) and takes two more: an
optional `label`, drawn beside the box and tied to it by `id`, or by a `useId`
id when there is none, and `customStylex`, applied last to the box. It takes
the native input attributes and `ref`. Without a label it renders exactly the
box it rendered before.

Export `ToggleSwitch` from the package root and from
`@lcabrera/ui/components/ToggleSwitch`. It keeps its props and takes
`customStylex`, applied last to the track, and its props type carries the
input's `ref`.

Add `Textarea`, exported from the package root and from
`@lcabrera/ui/components/Textarea`. It renders one native `<textarea>` and
takes `TextInput`'s optional visible `label`, `size` and `customStylex`, over
the same field styles. Its height follows `rows` and the reader can resize it
vertically; `size` sets its font size, padding and corner radius. It takes the
native textarea attributes and `ref`, so it is uncontrolled with
`defaultValue` and controlled with `value` and `onChange`. A `Form` field of
type `textarea` now renders it, and looks as it did.
