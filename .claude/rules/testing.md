---
paths:
  [
    '**/*.test.ts',
    '**/*.test.tsx',
    '**/*.test.mjs',
    '**/*.test.cjs',
    '**/*.spec.ts',
    '**/*.spec.tsx',
  ]
---

# Testing Standards

- Tests sit beside the unit under test (`ComponentName.test.tsx`, `foo.util.test.ts`).
- Use `@testing-library/react` for component tests.
- **In a repository that runs on Vite+, import test utilities from `vite-plus/test`** (`import { expect, test, vi } from 'vite-plus/test'`), never from `vitest`. It re-exports the Vitest that Vite+ bundles, so the test runtime always matches the toolchain. A repository without Vite+ imports from its own runner. A spec a browser runner drives imports from that runner instead: a Playwright spec from `@playwright/test`.
- Run the repository's own test task rather than the runner directly, so any arguments the task adds are applied.
- 80% minimum unit test coverage target.
- Every test asserts, directly or through a helper whose name starts with `expect`. No `expect` sits inside an `if`, a `catch` or a ternary, and none sits in a hook: a `beforeAll` precondition throws an `Error` instead.
- Every `.toThrow()` takes an argument: the message, the error class, or `expect.objectContaining(...)` naming what identifies the refusal.
- A test that makes a directory under the OS temp dir removes it in an `afterEach` or `afterAll`, or in a `finally` around the code that uses it. A test body's last line is not cleanup: a failing assertion never reaches it.
- Every store selector and action has a test, run against a store the test creates.
