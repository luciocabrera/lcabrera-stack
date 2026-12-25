---
name: table-stores
description: The store split inside @lcabrera/ui's Table system, where TableConfig, TableData and FiltersData each own a store behind a provider and the drawer keeps its own. Use when adding state to one of the Table's stores, writing or changing a Table selector or action hook, moving state between its providers, or reviewing a Table component that reads a store or a context directly. Not for an application's own store, which is the store-pattern skill.
user-invocable: true
paths: ['packages/ui/src/components/Table/**']
allowed-tools: Read
---

# The Table's stores

This skill documents the store split inside the Table system. The pattern itself, for any store an application or a package builds, is the `store-pattern` skill; this one is what the Table adds on top of it:

- split contexts by state volatility and lifecycle
- external stores via useSyncExternalStore
- strict Action/Selector boundary
- component usage via hooks, never raw store/context

## When to Apply

- Adding Table state (filters, sorting, pinning, pagination, grouping, drawer state)
- Moving state between the Table's providers, or adding a provider
- Writing or changing a Table selector or action hook
- Debugging a Table component that re-renders on a store it should not read
- Reviewing a Table PR for direct store or context use in a component

## ⚠️ MANDATORY References

**This SKILL.md provides OVERVIEW only. For exact patterns and constraints, read the reference files BEFORE implementing.**

| Reference                                                            | Use When                                                                                                                                                                                     |
| -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `references/table-contexts-action-selector.md`                       | Implementing or extending the Table store/context architecture                                                                                                                               |
| `references/architecture-templates/table-contexts/*.ARCHITECTURE.md` | The Table **system's** store split — read it, do not copy a file per new folder ([ADR-088](../../../docs/decisions/ADR-088-keep-living-architecture-docs-on-systems-not-on-every-folder.md)) |
| `../quality-gate-workflow/SKILL.md`                                  | Running post-change validation after store/context updates                                                                                                                                   |

**⚠️ DO NOT implement store/context changes without reading `references/table-contexts-action-selector.md` FIRST.**

## Quick Diagnostic — Which Reference to Open

| Situation                                          | Reference to read                                                                                                             |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Adding a new state field to an existing store      | `references/table-contexts-action-selector.md` → §Actions                                                                     |
| Building a new domain's store/context from scratch | `references/architecture-templates/table-contexts/contexts.ARCHITECTURE.md` (Table's system file — do not add one per folder) |
| Debugging a stale-render or missed-update bug      | `references/table-contexts-action-selector.md` → §Selectors                                                                   |
| Adding filter state for a new column               | `references/architecture-templates/table-contexts/filters-data.ARCHITECTURE.md`                                               |
| Adding config/meta state (density, pagination)     | `references/architecture-templates/table-contexts/table-config.ARCHITECTURE.md`                                               |
| Reviewing a PR for store misuse                    | Use the Review Checklist at the bottom of this file                                                                           |

## Core Rules

1. **Components consume selectors/actions, not store/context directly.**
2. **Context hooks are infrastructure hooks** used by selector/action hooks and provider internals.
3. **Selectors are read-only and stateless.**
4. **Actions encapsulate writes, side effects, and cross-store orchestration.**
5. **Capture one snapshot per store per action execution** (`const state = store.get()`) before reading fields.
6. **Store shape changes require matching selector/action coverage** and tests.

## Quick Pattern

```tsx
// ✅ Component: read via selectors, write via actions
const isLoading = useGetTableIsLoading();
const setColumnFilter = useSetColumnFilter<MyRow>();

const handleFilterChange = (value: string) => {
  setColumnFilter({ columnKey: 'status', filter: { operator: 'eq', value } });
};
```

```tsx
// ❌ Component directly reaching into context/store
const { columnsStore } = useTableConfigContextValue<MyRow>();
const filters = columnsStore.get()?.columnFilters;
columnsStore.set({ columnFilters: nextFilters });
```

## Architecture Anchors

Table is a **system**. These files describe that system's store split. Do not
copy them into a new folder, and do not add a Props table or a file-tree
listing ([ADR-088](../../../docs/decisions/ADR-088-keep-living-architecture-docs-on-systems-not-on-every-folder.md)):

- `packages/ui/src/components/Table/ARCHITECTURE.md`
- `references/architecture-templates/table-contexts/contexts.ARCHITECTURE.md`
- `references/architecture-templates/table-contexts/table-config.ARCHITECTURE.md`
- `references/architecture-templates/table-contexts/table-data.ARCHITECTURE.md`
- `references/architecture-templates/table-contexts/filters-data.ARCHITECTURE.md`

## Review Checklist

- [ ] Component imports selectors/actions only for state access.
- [ ] No `*.component.tsx` file imports `useTable*ContextValue` for store reads/writes.
- [ ] No `store.get()`/`store.set()` calls in view components.
- [ ] Action hooks snapshot store state once per store.
- [ ] Provider order matches lifecycle/volatility requirements.
- [ ] New state fields are exposed through selector hooks.
- [ ] Mutations are centralized in action hooks.

## Further Documentation

For full implementation details and examples, read:

- `references/table-contexts-action-selector.md`
- `references/architecture-templates/table-contexts/*.ARCHITECTURE.md` — Table's system files, not a per-folder template
- `../quality-gate-workflow/SKILL.md`
