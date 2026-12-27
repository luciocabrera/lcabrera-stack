---
'@lcabrera/ui': patch
---

In an `Agenda` with `renderEventDetails`, the tooltip of an event stays hidden while the details of that event are open.

An event for which `renderEventDetails` returns `null`, `undefined` or `false` opens no popover. Selecting it calls `onSelectEvent`, closes a popover open for another event and leaves focus on the event. Before, it opened an empty one.
