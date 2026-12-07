---
id: fallow-config-followups
title: chore(fallow): clear the config diagnostics fallow 3.53 reports
owner: agent:claude
status: review
branch: chore/1690-fallow-config-followups
area:
  - .fallowrc.json
  - reports/fallow/baselines/**
  - pnpm-workspace.yaml
  - scripts/release-version.mjs
  - scripts/lib/release-version*
  - scripts/lib/shipped-floors*
  - scripts/lib/fallow-entries*
  - .github/skills/fallow-code-checker/CONFIGURATION.md
  - docs/decisions/ADR-117-ship-a-version-band-and-gate-it-against-what-this-repository-publishes.md
started: 2026-12-07
updated: 2026-12-07
plan: (none)
pr: '#1691'
issue: #1690
---

## What

The follow-ups from the 2026-12-07 dependency refresh: the fallow config diagnostics fallow 3.53 reports, the root `esbuild` build permission that matches nothing, and the devkit changelog line `release:version` omits when the changesets already version devkit.

## Status / next

- Current step: in review
- Blockers: none
- Next: merge
