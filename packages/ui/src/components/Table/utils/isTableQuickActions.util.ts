import type { TableQuickAction } from '../Table.types';

import { TABLE_QUICK_ACTIONS } from '../Table.constants';

export const isTableQuickActions = (
  value: unknown,
): value is readonly TableQuickAction[] =>
  Array.isArray(value) &&
  value.every((action) =>
    (TABLE_QUICK_ACTIONS as readonly unknown[]).includes(action),
  );
