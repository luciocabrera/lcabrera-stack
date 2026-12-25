---
'@lcabrera/ui': minor
---

`@lcabrera/ui/hooks` exports `useStoreSelector` and `ProvideStoreContext` beside `useStore`, so an application builds a store the way the package does, without copying the two hooks. `useStoreSelector({ selector, store })` reads one slice of a `useStore` store through `useSyncExternalStore`, with the server snapshot while rendering on the server and hydrating. `ProvideStoreContext` puts a typed store value into a context whose type is erased at the module level, which is what a provider with a generic state type needs since `createContext` cannot be generic there.
