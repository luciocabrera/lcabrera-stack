import { describe, expect, it } from 'vite-plus/test';

import { toAuditTriggerSql } from './to-audit-trigger-sql.util.ts';

const triggers = (args: string) => `CREATE TRIGGER audit_row_stamp
  BEFORE INSERT OR UPDATE ON "app"."order"
  FOR EACH ROW EXECUTE FUNCTION "app".audit_row();
CREATE TRIGGER audit_row_log
  AFTER INSERT OR UPDATE OR DELETE ON "app"."order"
  FOR EACH ROW EXECUTE FUNCTION "app".audit_row(${args});`;

describe('toAuditTriggerSql', () => {
  it('stamps before the write and logs after it, passing the key, ignored and redacted columns', () => {
    expect(
      toAuditTriggerSql({
        ignore: ['views', 'updated_at'],
        key: ['tenant_id', 'id'],
        redact: ['secret', 'token'],
        schema: 'app',
        table: 'order',
      }),
    ).toBe(
      triggers(
        `'{tenant_id,id}', '{updated_at,updated_by,views}', '{secret,token}'`,
      ),
    );
  });

  it('always ignores the updated pair and redacts nothing by default', () => {
    expect(
      toAuditTriggerSql({ key: ['id'], schema: 'app', table: 'order' }),
    ).toBe(triggers("'{id}', '{updated_at,updated_by}', '{}'"));
  });

  it('refuses a key with no column', () => {
    expect(() =>
      toAuditTriggerSql({ key: [], schema: 'app', table: 'order' }),
    ).toThrow(new RangeError('key must name at least one column.'));
  });

  it('refuses a trigger on the log table itself', () => {
    expect(() =>
      toAuditTriggerSql({ key: ['id'], schema: 'app', table: 'audit_log' }),
    ).toThrow(new RangeError('audit_log takes no change-log trigger.'));
  });

  it.each([
    { schema: 'app"; --' },
    { table: 'Order' },
    { key: ['id', "x}', '{"] },
    { ignore: ['Views'] },
    { redact: ['secret,token'] },
  ])('refuses an unsafe name in %j', (unsafe) => {
    expect(() =>
      toAuditTriggerSql({
        key: ['id'],
        schema: 'app',
        table: 'order',
        ...unsafe,
      }),
    ).toThrow('Unsafe identifier');
  });
});
