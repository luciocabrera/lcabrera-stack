import type {
  TableGroupExpansionState,
  TableGroupFold,
} from '#ui/components/Table/Table.types';

type GetInitialExpansionStateArgs = {
  readonly defaultFold?: TableGroupFold;
  readonly hasSingleRowSubtotals?: boolean;
};

export const getInitialExpansionState = ({
  defaultFold = 'expanded',
  ...settings
}: GetInitialExpansionStateArgs = {}): TableGroupExpansionState => ({
  ...settings,
  defaultFold,
  toggledGroupPaths: new Set<string>(),
});
