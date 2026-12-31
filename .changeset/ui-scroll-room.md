---
'@lcabrera/ui': minor
---

Content no longer moves or sits off centre because of a scroll bar. Tabs, forms, side panels, the navigation menu, the app shell and lists of options keep the bar's width free on both sides; `Agenda` and a `Table` that scrolls itself keep it on the right only. A `Form` with a fixed height keeps that room in the padding around it, so give its container at least 1.25rem of inline padding. New prop: `hasScrollRoom` on `SidePanelBody`, on by default; turn it off when the content scrolls itself.

Where a scroll bar takes room, a `Table` can change to cards a little earlier. `compactBelow` and the 30rem of the view switch count the width inside the table's box. With `shouldFillHeight` that width is now always a bar smaller, not only while the bar shows, and everything in `AppShell` has a bar's width less on a page that scrolls, and twice that on one that does not. Nothing changes where bars lie over the content, as on phones.

Pressing an empty part of a tab in a `Form` with a pinned footer no longer scrolls the page.
