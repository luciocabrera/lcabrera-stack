---
'@lcabrera/ui': minor
---

`Tabs` takes `searchParam`, the name of a URL search parameter that keeps the open tab, so a reload or a shared link opens the same tab. A choice replaces the history entry and keeps the scroll position, `location.state` and the other parameters. It removes the hash, which would make React Router scroll to the element it names. While loaders are running, the last choice wins. Choosing the default tab removes the parameter, and a missing or unknown value opens the default. It needs React Router, and passing it together with `selectedTab` is a type error. Without `searchParam`, `Tabs` still uses no router.

`shouldRevalidateTabChange`, from `@lcabrera/ui/routing/shared/shouldRevalidateTabChange.util`, returns `false` from a route's `shouldRevalidate` when only that parameter changed, whatever happened to the hash, and `defaultShouldRevalidate` otherwise. Export it from every matched route with a loader, the parents and `root` included, because React Router asks each one separately.
