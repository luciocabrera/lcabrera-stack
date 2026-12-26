---
id: ui-form-cancel-to
title: Follow a Form's cancelTo after it has mounted
owner: agent:claude
status: active
branch: fix/2149-ui-form-cancel-to
area:
  - packages/ui/src/components/Form/Form.cancelToChange.test.tsx
  - packages/ui/src/components/Form/contexts/FormContext/FormContext.provider.tsx
  - packages/ui/src/components/Form/ARCHITECTURE.md
  - .changeset/ui-form-cancel-to.md
started: 2026-12-26
updated: 2026-12-26
plan: (none)
pr: (none)
issue: #2149
---

## What

`Form` keeps `cancelTo` in step with its prop.

## Status / next

- Merge waits until release 16 is cut
