import type {
  ColumnReference,
  QueryFilter,
} from '../db/query-builder/query-builder.types.ts';
import type { OwnFilters, OwnRule } from './permissions.types.ts';

import { OWN_ACTION_SUFFIX } from './permissions.constants.ts';

type ToOwnFiltersArgs = {
  readonly action: string;
  readonly permissions: ReadonlySet<string>;
  readonly resource: string;
  readonly rule: OwnRule;
  readonly userId: string;
};

type ToRuleFiltersArgs = {
  readonly rule: OwnRule;
  readonly userId: string;
};

const toRuleFilters = ({
  rule: { column, values },
  userId,
}: ToRuleFiltersArgs): readonly QueryFilter<ColumnReference>[] => {
  if (values === undefined) {
    return [{ column, operator: 'eq', value: userId }];
  }

  if (values.length === 0) {
    return [
      { column, operator: 'isNull' },
      { column, operator: 'isNotNull' },
    ];
  }

  return [{ column, operator: 'in', value: values }];
};

export const toOwnFilters = ({
  action,
  permissions,
  resource,
  rule,
  userId,
}: ToOwnFiltersArgs): OwnFilters => {
  if (permissions.has(`${action}_${resource}`)) {
    return { allowed: true, filters: [] };
  }

  if (!permissions.has(`${action}${OWN_ACTION_SUFFIX}_${resource}`)) {
    return { allowed: false };
  }

  return { allowed: true, filters: toRuleFilters({ rule, userId }) };
};
