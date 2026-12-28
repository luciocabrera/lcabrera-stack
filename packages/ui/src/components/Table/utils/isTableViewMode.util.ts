import type { TableViewMode } from '../Table.types';

import { TABLE_VIEW_MODES } from '../Table.constants';

export const isTableViewMode = (value: unknown): value is TableViewMode =>
  (TABLE_VIEW_MODES as readonly unknown[]).includes(value);
