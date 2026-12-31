---
'@lcabrera/ui': minor
---

`createListShouldRevalidate`, from `@lcabrera/ui/routing/shared/createListShouldRevalidate.service`, builds the `shouldRevalidate` of a list whose rows open in child routes. The list keeps its rows and its position while a panel opens and closes over it. It still loads after a submission, on `revalidate()` and when its search string or its own params change. It takes the place of `shouldRevalidatePersistCookieAction` on that route.

`crud` takes `isNested`: the view, edit and create links then keep the search string and the scroll position of the page. An action of `rowActions` takes `preventScrollReset`.

A row's menu opens at the first click again after a dialog gave the focus back to its button. Before, the cell took the focus and the menu closed at once.
