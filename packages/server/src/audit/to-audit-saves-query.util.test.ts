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
        isOldestFirst: false,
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
      expect(query).toMatch(
        hasTotals
          ? /LIMIT \$11::bigint\n\), whole AS/
          : /LIMIT \$11::bigint\n\), seen AS/,
      );
      expect(query).toMatch(
        hasTotals
          ? /save\.verb, save\.total_size, save\.total_tables, \n {4}row_number/
          : /save\.verb, \n {4}row_number/,
      );
      expect(query).toMatch(
        hasTotals
          ? /seen_size, entry\.total_size, entry\.total_tables\nFROM seen/
          : /seen_size\nFROM seen/,
      );
    },
  );

  it('selects what an entry holds, and orders and names by the options', () => {
    const query = toAuditSavesQuery({
      hasTargets: false,
      hasTotals: false,
      isOldestFirst: false,
      schema: 'shop',
    });

    expect(query).toContain('entry.changes::text AS changes');
    expect(query.split('array_position($12::text[]')).toHaveLength(4);
    expect(query).toContain('), entry.action) AS verb) AS said');
  });

  it.each([
    { direction: 'DESC', isAfter: '<', isOldestFirst: false },
    { direction: 'ASC', isAfter: '>', isOldestFirst: true },
  ])(
    'pages and answers $direction, and continues with what is $isAfter the cursor',
    ({ direction, isAfter, isOldestFirst }) => {
      const query = toAuditSavesQuery({
        hasTargets: false,
        hasTotals: false,
        isOldestFirst,
        schema: 'shop',
      });
      const order = `ORDER BY entry.at ${direction}, entry.transaction_id ${direction}`;

      expect(query).toContain(`${order}\n  LIMIT`);
      expect(query.endsWith(`${order}, entry.place`)).toBe(true);
      expect(query).toContain(
        `(entry.at, entry.transaction_id) ${isAfter} ($9,`,
      );
    },
  );

  it('refuses an unsafe schema name', () => {
    expect(() =>
      toAuditSavesQuery({
        hasTargets: false,
        hasTotals: false,
        isOldestFirst: false,
        schema: 'Shop',
      }),
    ).toThrow('Unsafe identifier');
  });
});
