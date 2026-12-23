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
