import type { ColumnFiltersState } from '#ui/components/Table';
import type { ColumnFilter } from '#ui/types/filterOperators.types';

import { serializeExplicitFiltersToURL } from '#ui/utils/urlState';

export const toDefaultFiltersParam = (
  defaultFilters: Readonly<Partial<ColumnFiltersState>>,
) =>
  serializeExplicitFiltersToURL(
    Object.fromEntries(
      Object.entries(defaultFilters).filter(
        (entry): entry is [string, ColumnFilter] => entry[1] !== undefined,
      ),
    ),
  );
