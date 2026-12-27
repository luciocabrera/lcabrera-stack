---
id: ui-form-footer-pinned
title: Let a form leave its footer after the last field
owner: agent:claude
status: review
branch: feat/2179-ui-form-footer-pinned
area:
  - packages/ui/src/components/Form/Form.*
  - packages/ui/src/components/Form/FormBody/**
  - packages/ui/README.md
  - apps/showcase/src/routes/swatches/**
  - apps/showcase/e2e/form-footer.spec.ts
  - apps/showcase/src/routes.ts
  - apps/showcase/src/INVENTORY.md
  - docs/decisions/ADR-171-stick-a-form-s-footer-and-clip-the-fields-under-it.md
  - .changeset/ui-form-footer-pinned.md
started: 2026-12-27
updated: 2026-12-27
plan: (none)
pr: '#2183'
issue: #2179
---

## What

`Form` takes `isFooterPinned`, so that a form ending with a required field can keep its buttons after it.

## Status / next

- Release 19
