---
'@lcabrera/vite-config': minor
---

The `vite-plus` peer moves to `1.8.0`, the version this package is now exercised against. The lint and React Router peers raise their floors to the versions it is tested with: `eslint` `^10.16.0`, `typescript-eslint` `^8.74.0`, `eslint-config-prettier` `^10.1.9`, `eslint-plugin-react-dom` and `eslint-plugin-react-x` `^5.30.7`, and `@react-router/dev` `^8.5.3`.

**This is the breaking part:** `vite-plus` is pinned exactly, so a consumer on 1.7.0 gets an unmet peer until it moves to 1.8.0.
