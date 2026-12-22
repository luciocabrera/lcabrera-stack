import { describe, expect, it } from 'vite-plus/test';

import { toRowSecuritySql } from './to-row-security-sql.util.ts';

describe('toRowSecuritySql', () => {
  it('enables and forces row-level security with one guarded policy', () => {
    expect(toRowSecuritySql({ schema: 'app', table: 'order' })).toBe(
      `ALTER TABLE "app"."order" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "app"."order" FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON "app"."order"
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);`,
    );
  });

  it.each([
    { schema: 'app"; --', table: 'items' },
    { schema: 'app', table: 'Items' },
  ])('refuses $schema with $table', (target) => {
    expect(() => toRowSecuritySql(target)).toThrow('Unsafe identifier');
  });
});
