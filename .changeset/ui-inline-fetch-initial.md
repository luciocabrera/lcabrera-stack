---
'@lcabrera/ui': minor
---

`VirtualSelect` and `VirtualList` call `onFetchInitial` once per mount, also when the function is written inline. In an application without React Compiler, an inline `onFetchInitial` that set state was called on every render and the page never stopped rendering. With React Compiler, a function that changed because a value it reads changed used to fetch again. It no longer does: to reload the options for a new source, for example the cities of another country, change the component's `key`.
