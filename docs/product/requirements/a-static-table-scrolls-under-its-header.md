---
id: a-static-table-scrolls-under-its-header
lines:
  - application
persona: application-developer
state: met
packages:
  - ui
requires:
  - render-a-small-read-only-table-that-sizes-to-its-rows
issues: []
evidence:
  - type: command
    ref: vp run test:ci
  - type: test
    ref: packages/ui/src/components/Table/Table.staticLayoutFill.test.tsx
  - type: test
    ref: apps/showcase/e2e/evals/cost-scroll.spec.ts
  - type: doc
    ref: docs/decisions/ADR-160-a-static-table-may-fill-its-parent-and-scroll-under-its-header.md
---

# A static table scrolls under its header

## Statement

Some of my tables have rows of different heights, such as a row that opens a
form, and more rows than fit the space I give them. I want such a table to take
the height of its box and scroll inside it with its header in view, and a
keyboard reader to be able to scroll it, without a second table component and
without changing the tables that size to their rows.

## Acceptance

- `Table` takes one prop for it in the static layout, and
  `vp run api-surface:verify` records it in `reports/api-surface/ui.txt`.
- With the prop, a browser test scrolls the rows by keyboard at 390px and
  1440px and finds the header at the top of the scroll area.
- With the prop, the scroll area is a named region with `tabIndex` 0, and its
  scroll padding is the header's height. A test asserts each.
- Without the prop, a static table has no region and no new Tab stop, and a
  test asserts both.
