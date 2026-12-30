import type { TableMetaState } from '#ui/components/Table/Table.types';

/** What `metaState` says about how groups fold and which subtotals show; a setting it leaves unset is left out. */
export const toExpansionSettings = (
  metaState: Partial<TableMetaState> | undefined,
) => ({
  ...(metaState?.defaultGroupFold !== undefined && {
    defaultFold: metaState.defaultGroupFold,
  }),
  ...(metaState?.hasSingleRowSubtotals !== undefined && {
    hasSingleRowSubtotals: metaState.hasSingleRowSubtotals,
  }),
});
