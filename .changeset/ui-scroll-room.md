---
'@lcabrera/ui': minor
---

Content no longer moves or sits off centre because of a scroll bar. Tabs, forms, side panels, the navigation menu, the app shell, lists of options and `Agenda` keep the bar's width free on both sides; a `Table` that scrolls itself keeps it on the right only. A `Form` with a fixed height keeps that room in the padding around it, so give its container at least 1.25rem of inline padding. New props: `hasScrollRoom` on `SidePanelBody` (on by default; turn it off when the content scrolls itself) and on `AppDotted` (off by default).

Pressing an empty part of a tab in a `Form` with a pinned footer no longer scrolls the page.
