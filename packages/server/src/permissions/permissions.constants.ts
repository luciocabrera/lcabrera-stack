export const PERMISSIONS_TABLE = 'permissions';

export const PERMISSION_NAME_START = /^[a-z]/u;

export const PERMISSION_NAME_WORD = /^[a-z0-9]+$/u;

export const SYNC_ACTOR = { id: 'sync_permissions', kind: 'system' } as const;
