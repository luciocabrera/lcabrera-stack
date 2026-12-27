---
'@lcabrera/ui': patch
---

A tab chosen in a `Tabs` with `searchParam` while the page reloads after a form submission, or after `revalidate()`, no longer leaves the old data on the page. The tab opens as before, and `Tabs` then starts the reload again. This covers `Form`, `useFetcher` and `useSubmit`. A tab change with nothing else running still runs no loader on a route with `shouldRevalidateTabChange`.

A tab chosen while the action of a `Form` or `useSubmit` still runs no longer cancels it. The tab opens at once, and the URL gets it when the action and its reload are done. The choice is dropped when the action throws, so the error boundary shows, when it redirects to another page, or when a link or Back takes the reader elsewhere first. For a `useFetcher` form nothing changes here: the tab goes to the URL at once, and React Router then ignores a redirect from its action.

The 0.42.0 notes advised leaving `shouldRevalidateTabChange` out of every route whose data a form on the page saves. A tab chosen in the strip no longer needs that. A `Link` or Back that changes only the tab during a save or its reload still cancels it, and with the helper the page then keeps the old data. Keep the helper off the routes of a page with such links.
