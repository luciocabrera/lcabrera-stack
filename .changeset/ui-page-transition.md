---
'@lcabrera/ui': minor
---

New style recipe for a list item that grows into the page it opens, at `@lcabrera/ui/design-system/tokens/pageTransition.stylex`. `pageTransitionStyles.root` goes on `<html>` and cross-fades the two pages; `shared(name)` goes on the item being opened and on its counterpart on the detail page, which then moves and resizes from one place to the other; `still(name)` keeps a header both pages have from fading. The links take the router's `viewTransition`, and the router's `useViewTransitionState` says which item to name. `pageTransitionVars` holds the durations and the easing for a theme on `<html>`. Every duration is zero under `prefers-reduced-motion: reduce`, and a browser without view transitions changes page at once. No CSS file is needed. The README has the recipe.
