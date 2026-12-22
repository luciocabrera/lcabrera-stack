/**
 * Gives every package that runs inside ESLint, or whose `typescript` peer
 * excludes the `build` catalog's version, TypeScript 6 in place of that peer,
 * so the catalog can move to TypeScript 7 before typescript-eslint accepts it.
 * The rules are in `scripts/lib/eslint-typescript.cjs`. It is temporary: once
 * typescript-eslint supports TypeScript 7
 * (https://github.com/typescript-eslint/typescript-eslint/issues/10940) and the
 * plugins that load the compiler API accept it, `@lcabrera/devkit` stops
 * shipping this file and its helpers, and `devkit sync` retires them.
 *
 * Usage: read by pnpm on every install. It throws, failing the install, when a
 * package's typescript peer is unreadable or excludes the TypeScript 6 it pins.
 */

const { readPackageAt } = require('./scripts/lib/eslint-typescript.cjs');

module.exports = { hooks: { readPackage: readPackageAt(__dirname) } };
