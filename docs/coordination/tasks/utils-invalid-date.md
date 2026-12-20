---
id: utils-invalid-date
title: Read an invalid Date as a missing date
owner: agent:claude
status: review
branch: fix/1762-utils-invalid-date
area:
  - packages/utils/src/formatters/parse-date.util.ts
  - packages/utils/src/formatters/parse-date.util.test.ts
  - packages/utils/src/formatters/format-date.util.test.ts
  - packages/ui/src/components/Table/Table.timeZone.test.tsx
  - .changeset/utils-invalid-date.md
started: 2026-12-20
updated: 2026-12-20
plan: (none)
pr: #1766
issue: #1762
---

## What

`parseDate` answers `undefined` for an invalid `Date` object, so `formatDate`
gives an empty string for it and a date cell with a `timeZone` no longer throws.

## Status / next

Built. Merge after the checks pass.
