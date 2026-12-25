---
'@lcabrera/ui': patch
---

`AppProviders`, and so `RootComponent`, reads the theme, the global settings and the language from the loader of the route whose id is `root`, wherever it is rendered. Rendered in a nested layout route whose loader returns none of them, it used that loader's data and fell back to the defaults; it now applies the values the root loader returns. The root route's data is taken whole: a nested loader's `globalSettings`, `theme` or `language` is no longer read when a `root` route exists, even for a value the root loader does not return, so return all three from the root loader. When no route has the id `root`, it reads the loader of the route it is rendered in, as before.
