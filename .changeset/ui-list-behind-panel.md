---
'@lcabrera/ui': minor
---

A list whose rows open in child routes keeps its rows and its position while a panel opens and closes over it. To get it, an app adds:

1. On the list's route, in place of `shouldRevalidatePersistCookieAction`:

   ```ts
   import { createListShouldRevalidate } from '@lcabrera/ui/routing/shared/createListShouldRevalidate.service';

   export const shouldRevalidate = createListShouldRevalidate();
   ```

   The list still loads after a submission, on `revalidate()` and when its search string or its own params change. When a save is dropped, such as by closing the panel while it runs, the list goes back to loading on every navigation until the page is loaded again, so the saved data shows. It needs `AppProviders` in the first page the server sends, and loads on every navigation without it.

2. `isNested: true` in the `crud` of the loader's `meta`, only when the view, edit and create routes are children of the list. Their links then keep the search string and the scroll position of the page. Leave it out where a row opens on a full page of its own.
3. `location.search` in its own close handler and in the redirects of its actions. The close handler also passes `preventScrollReset: true` to `navigate`. An action of `rowActions` that links to a panel can set `preventScrollReset` too.

Nothing changes for an app that adds none of this, apart from one fix: a row's menu opens at the first click every time. Before, the cell could take the focus and the menu closed at once, for example after a dialog gave the focus back to the menu's button.
