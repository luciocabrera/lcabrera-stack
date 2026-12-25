---
'@lcabrera/ui': minor
---

Adds `Agenda`, a day or a week of time slots with one column per resource, from `@lcabrera/ui` and `@lcabrera/ui/components/Agenda`. It draws events at their wall-clock times in one IANA `timeZone`, daylight-saving days included, with overlapping events side by side. A free slot calls `onSelectSlot`, or is a link when `getSlotHref` is given, and an event calls `onSelectEvent`. `openRanges` closes every slot outside a resource's ranges, a short event keeps its full label in its accessible name and a tooltip, and the grid has one tab stop moved by the arrow keys. Its texts come from the new `agenda` section of the translations and its formats from `useLocale`, and `agendaVars` from `@lcabrera/ui/components/Agenda/Agenda.vars.stylex` sets its sizes and colours.
