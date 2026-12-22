---
'@lcabrera/devkit': minor
---

The `monorepo` and `full` rungs now place a pnpm install hook, `.pnpmfile.cjs`, with the two modules it requires, `eslint-typescript.cjs` and `semver-range.cjs`. Once the `build` catalog names TypeScript 7 or later, every install gives TypeScript 6 in place of the `typescript` peer to each package that declares an ESLint peer, and to each package whose `typescript` peer excludes the `build` catalog's version. While the catalog is on TypeScript 6, as a created tree's is, the hook changes nothing. A tree can then move its catalog to TypeScript 7, with `tsc` and Vite+ on it, and the ESLint config `@lcabrera/vite-config` ships still loads typescript-eslint and its plugins. `create`, `init` and `sync` write the three files like every other seed. The hook is temporary: once typescript-eslint supports TypeScript 7 (typescript-eslint#10940) and the plugins that load the compiler API accept it, a release stops shipping the files and `sync` retires them.
