import { describe, expect, it } from 'vite-plus/test';

import { toAuditLogQuery } from './to-audit-log-query.util.ts';

describe('toAuditLogQuery', () => {
  it.each([
    { hasTargets: false, reads: 1, tenantChecks: 1 },
    { hasTargets: true, reads: 2, tenantChecks: 3 },
  ])(
    'reads the log $reads times inside the tenant when hasTargets is $hasTargets',
    ({ hasTargets, reads, tenantChecks }) => {
      const query = toAuditLogQuery({ hasTargets, schema: 'shop' });

      expect(query.match(/"shop"\."audit_log"/g)).toHaveLength(reads);
      expect(query.match(/tenant_id = NULLIF/g)).toHaveLength(tenantChecks);
      expect(query).toContain(
        hasTargets
          ? 'FROM history AS entry'
          : 'FROM "shop"."audit_log" AS entry',
      );
      expect(query.startsWith(hasTargets ? 'WITH target' : 'SELECT')).toBe(
        true,
      );
    },
  );

  it('refuses an unsafe schema name', () => {
    expect(() =>
      toAuditLogQuery({ hasTargets: false, schema: 'Shop' }),
    ).toThrow('Unsafe identifier');
  });
});
