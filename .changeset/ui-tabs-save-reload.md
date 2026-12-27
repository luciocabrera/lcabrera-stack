---
'@lcabrera/ui': patch
---

A tab chosen in a `Tabs` with `searchParam` while the page reloads after a form submission, or after `revalidate()`, no longer leaves the old data on the page. The tab opens as before, and `Tabs` then starts the reload again. This covers `Form`, `useFetcher` and `useSubmit`. A tab change with nothing else running still runs no loader on a route with `shouldRevalidateTabChange`.

A tab chosen while a form action still runs no longer cancels it. The tab opens at once, and the URL follows when the action has answered. If the action redirects to another page, the reader goes there.

The 0.42.0 notes advised leaving `shouldRevalidateTabChange` out of every route whose data a form on the page saves. That no longer applies: export it from those routes too.
