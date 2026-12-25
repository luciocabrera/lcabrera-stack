---
'@lcabrera/ui': patch
---

`AppProviders`, and so `RootComponent`, reads the theme, the global settings and the language from the loader of the route whose id is `root`, wherever it is rendered. Rendered in a nested layout route whose loader returns none of them, it used that loader's data and fell back to the defaults; it now applies the values the root loader returns. Each value is read on its own: it comes from the `root` route when that route's loader returns it, and otherwise from the loader of the route `AppProviders` is rendered in. A nested loader that returns a value the root loader leaves out is still read, and when no route has the id `root`, every value comes from the route it is rendered in, as before.
