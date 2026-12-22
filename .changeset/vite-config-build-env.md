---
'@lcabrera/vite-config': minor
---

`createReactRouterRunConfig` takes `buildEnv`, a list of variable names or wildcard patterns such as `VITE_*`, for the variables the build reads besides `NODE_ENV`. Each one now reaches `react-router build` and keys its cache. Before, Vite Task passed the build only `NODE_ENV` and its default system variables. A variable such as a commit SHA was unset under `vp run build`, and a changed value replayed the previous build from the cache. With no `buildEnv`, the build is unchanged.
