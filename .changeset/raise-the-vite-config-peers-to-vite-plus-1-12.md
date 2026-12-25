---
'@lcabrera/vite-config': minor
---

The `vite-plus` peer moves to `1.12.0`, the version this package is now exercised against. The other peers raise their floors to the versions it is tested with: `typescript-eslint` `^8.77.0`, `eslint-plugin-react-dom` and `eslint-plugin-react-x` `^5.30.10`, and `globals` `^17.15.1`.

**This is the breaking part:** `vite-plus` is pinned exactly, so a consumer on 1.11.1 gets an unmet peer until it moves to 1.12.0. Move the `vite` alias with it, to `npm:@voidzero-dev/vite-plus-core@8.4.5000`. `vitest` stays on 5.1.2.
