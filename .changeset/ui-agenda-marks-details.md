---
'@lcabrera/ui': minor
---

`Agenda` gains event marks, event details, keyboard access to its headers and themes in `customStylex`, and `Tooltip` gains `isOpen`.

- **Marks.** An `Agenda` event can carry `marks`, drawn after its label. A mark with an `icon` is drawn as that icon, with its `label` as the icon's accessible name; one without an icon is drawn as its `label`. The mark labels follow the event's label in the block's accessible name and tooltip, and the `event` and `timeOff` texts of the `agenda` translations receive them as `marks`. The `AgendaEventMark` type is exported.
- **Event details.** `renderEventDetails` opens a popover anchored to the selected block, holding what it returns, and `onSelectEvent` is still called. The popover takes focus when it opens, and Escape or a click outside closes it and gives focus back to the block. It shows its event as new `events` with the same `id` hold it, and closes once the grid no longer draws the event's block.
- **Headers.** The day and resource headers join the grid's roving focus: Up from a column's first slot or event reaches its resource header and then its day header, Down comes back, and Left and Right move along a header row. A header too long for its column shows its whole text in a tooltip on hover and while it has focus, and a grid where nothing can be selected takes one tab stop on its first cut header.
- **Themes.** `Agenda`'s `customStylex` takes a `stylex.createTheme` result, on its own or in a list with styles, so the theme example in the README typechecks.
- **Tooltip.** `Tooltip` takes `isOpen`, for a trigger whose container takes focus for it and is named by the same text. It no longer shows or hides its popover twice when hover and focus both reach it, which the first browsers to ship popovers threw on.
