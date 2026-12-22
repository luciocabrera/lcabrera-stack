/**
 * Gives the ESLint toolchain TypeScript 6 while every workspace, and vite-plus
 * with it, resolves the catalog's TypeScript 7 (ADR-139).
 *
 * This repository installs through the hook `@lcabrera/devkit` ships: the
 * rules are its copy, and only the `require` path differs from its
 * `.pnpmfile.cjs`, which `scripts/pnpmfile-shipped.test.mjs` holds.
 *
 * Usage: read by pnpm on every install. It throws, failing the install, when a
 * package's typescript peer is unreadable or excludes the TypeScript 6 it pins.
 */

const {
  readPackageAt,
} = require('./packages/devkit/assets/workspace/scripts/lib/eslint-typescript.cjs');

module.exports = { hooks: { readPackage: readPackageAt(__dirname) } };
