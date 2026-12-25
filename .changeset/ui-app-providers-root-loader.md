---
'@lcabrera/ui': patch
---

`AppProviders`, and so `RootComponent`, reads the theme, the global settings and the language from the loader of the route whose id is `root`, wherever it is rendered. Rendered in a nested layout route whose loader returns none of them, it used that loader's data and fell back to the defaults; it now applies the values the root loader returns. When the `root` route returns loader data, that data is taken whole: a nested loader's `globalSettings`, `theme` or `language` is no longer read, even for a value the root loader leaves out, so return all three from the root loader. When the `root` route returns no data, or has no loader, the nested loader is read as before. When no route has the id `root`, it also reads the loader of the route it is rendered in.
