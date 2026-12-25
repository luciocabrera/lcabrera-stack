---
'@lcabrera/devkit': minor
---

New `store-pattern` skill, placed with the other skills at every rung. It tells an agent working in an application how shared UI state is built on `@lcabrera/ui`: a store from `useStore` that lives outside React, owned by a provider whose context carries the store rather than the state; components that read one slice through a selector hook built on `useStoreSelector` and write through an action hook that takes one snapshot per run; one folder per domain with its types, constants, context, provider, selectors and actions; `ProvideStoreContext` for a provider whose state type is a type parameter; when to split a store by rate of change; a review checklist; and what the pattern is not for, such as one component's own state, a loader's data or a form's fields. It loads on its own for a file under a `contexts` folder.

The `react-19` skill's rule against a plain `createContext` for shared state now names the `store-pattern` skill as the place that says how.
