import { toSessionTarget } from '../sessions/to-session-target.util.ts';
import {
  PERMISSIONS_TABLE,
  ROLE_PERMISSIONS_TABLE,
  ROLES_TABLE,
  USER_ROLES_TABLE,
} from './permissions.constants.ts';

export const toRolesTargets = (schema: string) => ({
  permissions: toSessionTarget({ schema, table: PERMISSIONS_TABLE }),
  rolePermissions: toSessionTarget({ schema, table: ROLE_PERMISSIONS_TABLE }),
  roles: toSessionTarget({ schema, table: ROLES_TABLE }),
  userRoles: toSessionTarget({ schema, table: USER_ROLES_TABLE }),
});
