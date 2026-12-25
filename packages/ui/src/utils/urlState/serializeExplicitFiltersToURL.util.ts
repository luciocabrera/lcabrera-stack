import type { ColumnFiltersState } from '#ui/components/Table';

import { filtersCodec } from './filtersCodec.util';

export const serializeExplicitFiltersToURL = (filters: ColumnFiltersState) =>
  filtersCodec.serialize(filters);
