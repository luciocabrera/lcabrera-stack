---
id: ui-single-select-keeps
title: Keep a single select's value when its chosen option is clicked again
owner: agent:claude
status: review
branch: fix/2194-ui-single-select-keeps
area:
  - packages/ui/src/components/VirtualSelect/**
  - packages/ui/src/components/VirtualList/**
  - .changeset/ui-single-select-keeps-value.md
started: 2026-12-27
updated: 2026-12-27
plan: (none)
pr: (none)
issue: #2194
---

## What

A click on the chosen option of a single select keeps the value and closes the list, as Enter does.

## Status / next

- Release 20 if it is ready in time, otherwise 21
