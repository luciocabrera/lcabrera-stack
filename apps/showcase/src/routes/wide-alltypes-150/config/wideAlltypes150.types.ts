import type { TablePage } from '@lcabrera/server/table-page/table-page.types';
import type { TableGridRow } from '@lcabrera/ui/components/Table/Table.types';

import type { WideAlltypes150 } from '@/services';

export type WideAlltypes150TableResponse = Omit<
  TablePage<WideAlltypes150>,
  'data'
> & {
  readonly data: readonly TableGridRow<WideAlltypes150>[];
};
