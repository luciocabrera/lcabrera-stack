export const AUDIT_LOG_TABLE = 'audit_log';

export const AUDIT_FUNCTION = 'audit_row';

export const ALWAYS_IGNORED_COLUMNS = ['updated_at', 'updated_by'];

export const AUDIT_ACTIONS = ['insert', 'update', 'delete'] as const;

export const AUDIT_PAGE_SIZE = 50;

export const AUDIT_COLUMNS = [
  'created_at',
  'created_by',
  ...ALWAYS_IGNORED_COLUMNS,
];
