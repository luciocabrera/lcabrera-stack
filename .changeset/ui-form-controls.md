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

Add `FileInput`, exported from the package root and from
`@lcabrera/ui/components/FileInput`. It renders a native
`<input type="file">` behind a button-styled label and lists the names of the
chosen files beside it, back to the empty text when its form resets. It takes an optional visible `label`, `size` on the
`Button` scale for the button (`sm` by default), `customStylex` applied last to
the button, and the native input attributes such as `accept`, `multiple` and
`name`, and `ref`. Its texts come from a new `fileInput` translation section
(`choose`, `chooseMultiple` and `empty`), or from the `buttonLabel` and
`emptyLabel` props. In a router `<Form>` with `encType='multipart/form-data'`
the action reads the chosen files from the form data.
