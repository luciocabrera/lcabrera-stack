import { describe, expect, it } from 'vite-plus/test';

import { toOwnFilters } from './to-own-filters.util.ts';

const USER = '0198c0de-0000-7000-8000-000000000001';
const BY_ASSIGNEE = { column: 'assignee_id' };

describe('toOwnFilters', () => {
  it.each([
    {
      expected: { allowed: true, filters: [] },
      held: ['update_tasks'],
      rule: BY_ASSIGNEE,
      when: 'the wider key',
    },
    {
      expected: {
        allowed: true,
        filters: [{ column: 'assignee_id', operator: 'eq', value: USER }],
      },
      held: ['update_own_tasks'],
      rule: BY_ASSIGNEE,
      when: 'only the own key, ruled by a column',
    },
    {
      expected: {
        allowed: true,
        filters: [
          {
            column: { column: 'user_id', source: 'agent' },
            operator: 'eq',
            value: USER,
          },
        ],
      },
      held: ['update_own_tasks'],
      rule: { column: { column: 'user_id', source: 'agent' } },
      when: 'only the own key, ruled by a joined column',
    },
    {
      expected: {
        allowed: true,
        filters: [{ column: 'id', operator: 'in', value: [7, 9] }],
      },
      held: ['update_own_tasks'],
      rule: { column: 'id', values: [7, 9] },
      when: 'only the own key, ruled by values',
    },
    {
      expected: {
        allowed: true,
        filters: [
          { column: 'id', operator: 'isNull' },
          { column: 'id', operator: 'isNotNull' },
        ],
      },
      held: ['update_own_tasks'],
      rule: { column: 'id', values: [] },
      when: 'only the own key, ruled by no values',
    },
    {
      expected: { allowed: false },
      held: ['read_tasks', 'update_own_invoices', 'update_owntasks'],
      rule: BY_ASSIGNEE,
      when: 'neither key',
    },
  ])('answers $expected.allowed for $when', ({ expected, held, rule }) => {
    expect(
      toOwnFilters({
        action: 'update',
        permissions: new Set(held),
        resource: 'tasks',
        rule,
        userId: USER,
      }),
    ).toEqual(expected);
  });
});
