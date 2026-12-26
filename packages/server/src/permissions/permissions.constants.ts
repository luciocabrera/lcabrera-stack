export const PERMISSIONS_TABLE = 'permissions';

export const PERMISSION_NAME_START = /^[a-z]/u;

export const PERMISSION_NAME_WORD = /^[a-z0-9]+$/u;

export const SYNC_ACTOR = { id: 'sync_permissions', kind: 'system' } as const;

export const OWNER_ROLE = { key: 'owner', name: 'Owner' } as const;

export const ROLES_TABLE = 'roles';

export const ROLE_PERMISSIONS_TABLE = 'role_permissions';

export const USER_ROLES_TABLE = 'user_roles';

export const ROLES_LOG_VIEW = 'roles_log';

export const ROLE_TENANT_TABLES = [
  ROLES_TABLE,
  ROLE_PERMISSIONS_TABLE,
  USER_ROLES_TABLE,
];

export const OWN_ACTION_SUFFIX = '_own';

export const OWNER_MEMBER_STATUS = 'active';
