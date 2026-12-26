---
'@lcabrera/ui': minor
---

An `Agenda` event can carry `marks`, drawn after its label: a mark with an `icon` is drawn as that icon with its `label` as the icon's accessible name, and one without an icon as its `label`. The mark labels follow the event's label in the block's accessible name and tooltip, and the `event` and `timeOff` texts of the `agenda` translations receive them as `marks`. `renderEventDetails` opens a popover anchored to the selected block holding what it returns; it takes focus when it opens, Escape or a click outside closes it and gives focus back to the block, and `onSelectEvent` is still called. A day or resource header too long for its column shows its whole text in a tooltip on hover and on focus. The `AgendaEventMark` type is exported.
