import { describe, expect, it } from 'vite-plus/test';

import { toAuditSavesQuery } from './to-audit-saves-query.util.ts';

const LOG = '"shop"."audit_log"';

describe('toAuditSavesQuery', () => {
  it.each([
    { hasTargets: false, hasTotals: false, reads: 2 },
    { hasTargets: false, hasTotals: true, reads: 3 },
    { hasTargets: true, hasTotals: false, reads: 2 },
    { hasTargets: true, hasTotals: true, reads: 3 },
  ])(
    'reads the log $reads times, each inside the tenant, with targets $hasTargets and totals $hasTotals',
    ({ hasTargets, hasTotals, reads }) => {
      const query = toAuditSavesQuery({
        hasTargets,
        hasTotals,
        schema: 'shop',
      });
      const source = hasTargets ? 'history' : LOG;

      expect(query.split(LOG)).toHaveLength(reads + 1);
      expect(query.match(/tenant_id = NULLIF/g)).toHaveLength(
        2 + (hasTargets ? 2 : 0) + (hasTotals ? 1 : 0),
      );
      expect(query).toContain(`FROM ${source} AS entry`);
      expect(query).toContain(`JOIN ${source} AS entry`);
      expect(query).toContain(`FROM ${hasTotals ? 'whole' : 'page'} AS save`);
      expect(query.startsWith(hasTargets ? 'WITH target' : 'WITH rule')).toBe(
        true,
      );
      expect(query.includes('jsonb_to_recordset($18::jsonb)')).toBe(hasTargets);
      expect(query.includes('ANY ($19::text[])')).toBe(hasTargets);
      expect(query.includes('save.total_size, save.total_tables,')).toBe(
        hasTotals,
      );
      expect(query.includes('entry.total_size, entry.total_tables')).toBe(
        hasTotals,
      );
      expect(query.includes(', whole AS MATERIALIZED')).toBe(hasTotals);
      expect(query).not.toContain('undefined');
    },
  );

  it('refuses an unsafe schema name', () => {
    expect(() =>
      toAuditSavesQuery({
        hasTargets: false,
        hasTotals: false,
        schema: 'Shop',
      }),
    ).toThrow('Unsafe identifier');
  });
});
