---
'@lcabrera/ui': patch
---

`AppProviders`, and so `RootComponent`, reads the theme, the global settings and the language from the loader of the route whose id is `root`, wherever it is rendered. Rendered in a nested layout route whose loader returns none of them, it used that loader's data and fell back to the defaults; it now applies the values the root loader returns. When no route has the id `root`, it reads the loader of the route it is rendered in, as before.
