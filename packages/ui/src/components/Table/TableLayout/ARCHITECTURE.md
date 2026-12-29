# TableLayout Architecture

Top-level entry point for route-based table usage. Sets up all context
providers, wraps data fetching in Suspense, and renders the `Table`
component with resolved data.

## File Structure

```
TableLayout/
├── TableLayout.component.tsx   → Provider stack + Suspense + Table
├── TableLayout.types.ts        → TableLayoutProps (columns, dataPromise, config, ...)
├── TableLayout.stylex.ts       → Container styles
├── useTablePersistence.hook.ts → Holds the persistence fetchers and returns their submitters
└── index.ts                    → Barrel export
```

## Public API

- `index.ts` exports only `TableLayout` and `TableLayoutProps`.
- `createLazyTableLayout` must be imported directly from
  `./createLazyTableLayout` to avoid mixing static and dynamic imports of
  `TableLayout.component.tsx` in the same barrel path.

## Provider Stack

```mermaid
graph TD
  TL["TableLayout"] --> TPC["TablePersistenceContext (useTablePersistence)"]
  TPC --> container["div.container"]
  container --> TCP["TableConfigProvider (columnsState + groupingState + metaState)"]
  TCP --> FDP["FiltersDataProvider (columnsState.columns)"]
  FDP --> TSB["TableSuspenseBoundary"]
  TSB -->|pending| SK["TableSkeleton"]
  TSB -->|resolved| TDR["TableDataResolver"]
  TDR --> T["Table (dataErrorSelector, dataSelector, dataTotalSelector, onLoadMore, response)"]

  style TSB stroke-dasharray: 5 5
```

## Persistence fetchers outlive the control that submits

A sort, a filter or a totals placement is persisted by submitting to the
persist-cookie action, which redirects to the URL that carries it. The control
that submits usually sits in a popover that closes in the same handler. React
Router drops the redirect of a fetcher whose last owner has unmounted, so the
loader would never run again
([#1153](https://github.com/luciocabrera/lcabrera-stack/issues/1153)).
The layout owns the table-state, UI-flag and column-sizing fetchers above the
suspense boundary. `useTablePersistence` creates them and returns their
submitters, and the layout provides those as `TablePersistenceContext`, so every
persist action submits through a fetcher the layout keeps mounted. A `Table`
rendered without the layout has no such context and persists nothing
([ADR-142](../../../../../../docs/decisions/ADR-142-a-table-given-rows-keeps-its-state-in-memory-and-the-route-level-layout-supplies-persistence.md)).

## Props

| Prop                | Type                                                | Required | Description                                                                                              |
| ------------------- | --------------------------------------------------- | -------- | -------------------------------------------------------------------------------------------------------- |
| `columnsState`      | `TableColumnsStateInput<TData>`                     | Yes      | Loader-seeded initial column state                                                                       |
| `dataErrorSelector` | `(r: TResponse) => TableResponseError \| undefined` | No       | Why the read returned no rows, when the endpoint said so — surfaced in the empty body (ADR-068)          |
| `dataPromise`       | `Promise<TResponse>`                                | Yes      | Async data source                                                                                        |
| `dataSelector`      | `(r: TResponse) => TData[]`                         | Yes      | Extract rows from response                                                                               |
| `dataTotalSelector` | `(r: TResponse) => number \| undefined`             | No       | Extract total row count; `undefined` on a load-more page keeps the stored total (count once per session) |
| `groupingState`     | `Partial<TableGroupingState>`                       | No       | Loader-seeded grouping query. Absent seeds empty grouping                                                |
| `metaState`         | `Partial<TableMetaState>`                           | Yes      | Loader-seeded capability and chrome (include `crud` + `deleteActionPath` here for row/create actions)    |
| `onLoadMore`        | Infinite scroll callback                            | No       | Fetch next page                                                                                          |
| `shouldFillHeight`  | `boolean`                                           | No       | Static layout only: takes the parent's height; without it the layout is as tall as its rows (ADR-208)    |

## suspenseKey Behavior

`suspenseKey` is now a legacy compatibility prop and is ignored by
`TableLayout`. Query transitions no longer force Suspense remounts,
which allows current rows to stay mounted while in-table loading shimmer
is shown.

`TableSkeleton` remains the fallback for first load and hard pending
states where Suspense genuinely has no resolved content yet.
