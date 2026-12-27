import { describe, expect, it } from 'vite-plus/test';

import {
  ALWAYS_IGNORED_COLUMNS,
  AUDIT_ACTIONS,
  AUDIT_COLUMNS,
  AUDIT_FUNCTION,
  AUDIT_LOG_TABLE,
} from './audit.constants.ts';

describe('audit constants', () => {
  it('names the log table and the trigger function', () => {
    expect({ AUDIT_FUNCTION, AUDIT_LOG_TABLE }).toEqual({
      AUDIT_FUNCTION: 'audit_row',
      AUDIT_LOG_TABLE: 'audit_log',
    });
  });

  it('names the actions as the trigger writes them', () => {
    expect(AUDIT_ACTIONS).toEqual(['insert', 'update', 'delete']);
  });

  it('never counts the updated pair as a change', () => {
    expect(ALWAYS_IGNORED_COLUMNS).toEqual(['updated_at', 'updated_by']);
  });

  it('names the four audit columns', () => {
    expect(AUDIT_COLUMNS).toEqual([
      'created_at',
      'created_by',
      'updated_at',
      'updated_by',
    ]);
  });
});
