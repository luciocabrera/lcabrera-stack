import type { TenantTable } from './tenancy.types.ts';

import { toSessionTarget } from '../sessions/to-session-target.util.ts';
import { CURRENT_TENANT_SQL } from './tenancy.constants.ts';

export const toRowSecuritySql = (tenantTable: TenantTable) => {
  const target = toSessionTarget(tenantTable);

  return `ALTER TABLE ${target} ENABLE ROW LEVEL SECURITY;
ALTER TABLE ${target} FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON ${target}
  USING (tenant_id = ${CURRENT_TENANT_SQL})
  WITH CHECK (tenant_id = ${CURRENT_TENANT_SQL});`;
};
