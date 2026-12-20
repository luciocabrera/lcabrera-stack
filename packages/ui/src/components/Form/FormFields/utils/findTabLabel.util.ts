import type { TabFieldNode } from '#ui/components/Form/Form.types';

import { flattenFields } from '#ui/components/Form/utils/flattenFields.util';

type FindTabLabelArgs<TValues extends Record<string, unknown>> = {
  readonly accessor: string | undefined;
  readonly field: TabFieldNode<TValues>;
};

export const findTabLabel = <TValues extends Record<string, unknown>>({
  accessor,
  field,
}: FindTabLabelArgs<TValues>) =>
  field.tabs.find((tab) =>
    flattenFields(tab.fields).some((leaf) => leaf.accessor === accessor),
  )?.label;
