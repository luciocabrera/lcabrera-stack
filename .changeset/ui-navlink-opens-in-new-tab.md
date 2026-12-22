---
'@lcabrera/ui': minor
---

`NavLink` takes `opensInNewTab`. When set, the link gets `target="_blank"` and `rel="noopener"`, and a visually hidden hint is appended to its content, so a screen reader announces that the link opens a new tab. A `target` or `rel` you pass wins over these defaults. The hint is the new translations key `navigation.opensInNewTab`, `Opens in a new tab` in English; override it like any other text. A navbar link item takes the prop too. An `aria-label` on the link replaces its content as the accessible name, hint included.

A `NavLink` whose `to` is an absolute URL on another origin is no longer marked as the current page or given the active style, with or without `isActive`, and its `prefetch` is `none`. On the server and while hydrating, where the page's origin is unknown, every absolute URL counts as another origin.
