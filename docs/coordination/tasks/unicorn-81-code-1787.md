---
id: unicorn-81-code-1787
title: Pass the unicorn 81 rules that have a code fix
owner: agent:claude
status: active
branch: refactor/1787-unicorn-81-code-fixes
area:
  - apps/showcase/scripts/check-lighthouse-scores.mjs
  - apps/showcase/scripts/lighthouse-audit.mjs
  - apps/showcase/src/features/showcase/ShowcasePage/**
  - apps/showcase/src/routes/evals/**
  - evals/pr-report/**
  - packages/api/src/olap/**
  - packages/devkit/scripts/**
  - packages/eval-history/src/**
  - packages/repo-standards/scripts/**
  - packages/server/src/**
  - packages/ui/src/components/Form/Form.locale.test.tsx
  - packages/ui/src/components/Form/contexts/FormContext/utils/getInitialFieldsState.util.ts
  - packages/ui/src/components/Form/fields/FormFieldDisplay/utils/formatFieldDisplayValue.util.test.ts
  - packages/ui/src/components/Form/fields/NumericFieldControl/utils/parseDecimalInput.util.test.ts
  - packages/ui/src/components/Form/fields/NumericFieldControl/utils/parseDecimalInput.util.ts
  - packages/ui/src/components/Table/Table.locale.test.tsx
  - packages/ui/src/components/Table/TableGroupAggregate/TableGroupShare/utils/formatSharePercent.util.test.ts
  - packages/ui/src/components/Table/TableHeaderCell/TableHeaderActionsMenu/GroupActions/GroupActions.test.tsx
  - packages/ui/src/components/Table/TableSettingsDrawer/ColumnOrderSection/ColumnOrderSectionContext/actions/useToggleColumnVisibility.hook.test.ts
  - packages/ui/src/components/Table/TableSettingsDrawer/DetailsSection/utils/buildCustomMetadataRows.util.ts
  - packages/ui/src/components/Table/contexts/TableConfig/columns/actions/utils/resolveColumnSizingUpdate.util.ts
  - packages/ui/src/components/Table/contexts/TableConfig/expansion/utils/collectGroupLevelFoldPaths.util.ts
  - packages/ui/src/components/Table/contexts/TableConfig/grouping/utils/resolveGroupPathKey.util.test.ts
  - packages/ui/src/components/Table/filters/FilterInputs/OperatorSelect/OperatorSelect.component.test.tsx
  - packages/ui/src/components/Table/utils/getNewPinningBasedOnColumnKey.util.ts
  - packages/ui/src/components/Table/utils/getPinnedDerivedColumnsState.util.ts
  - packages/ui/src/contexts/GlobalSettingsContext/GlobalSettingsContext.provider.tsx
  - packages/ui/src/routing/loaders/createTableRouteLoader.util.ts
  - packages/utils/src/formatters/**
  - .changeset/unicorn-81-*.md
started: 2026-12-21
updated: 2026-12-21
plan: (none)
pr: (none)
issue: #1787
---

## What

Fix in code the findings `eslint-plugin-unicorn` 81 reports for
`no-magic-escape-sequences`, `prefer-default-parameters` and
`prefer-string-coercion`, while the catalog stays on 80.

## Status / next

- Current step: fixing the findings
- Blockers: none
- Next: gate, then hand back for review
