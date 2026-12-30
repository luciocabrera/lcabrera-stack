---
id: ui-form-cancel-no-ask
title: Cancel leaves at once when a form is told not to ask
owner: agent:claude
status: active
branch: fix/2384-ui-form-cancel-no-ask
area:
  - packages/ui/src/components/Form/FormFooter/hooks/useFormDiscardConfirm.hook*
  - packages/ui/src/components/Form/contexts/FormContext/selectors/**
  - packages/ui/src/components/Form/Form.leaving.test.tsx
  - .changeset/ui-form-cancel-no-ask.md
started: 2026-12-30
updated: 2026-12-30
plan: (none)
pr: (none)
issue: #2384
---

## What

Cancel of a `Form` with `shouldAskBeforeLeaving={false}` leaves without a question.

## Status / next

- Merge after #2382 (minimatch) is on main
