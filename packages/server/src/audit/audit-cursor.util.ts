import { z } from 'zod';

const atSchema = z.iso.datetime({ precision: 6 });
const transactionSchema = z.string().regex(/^\d{1,19}$/);

const entrySchema = z.tuple([atSchema, transactionSchema, z.guid()]);
const saveSchema = z.tuple([atSchema, transactionSchema]);

type AuditCursor = AuditSaveCursor & { readonly id: string };

type AuditSaveCursor = {
  readonly at: string;
  readonly transactionId: string;
};

const encode = (place: readonly string[]) =>
  Buffer.from(JSON.stringify(place)).toString('base64url');

const decode = (cursor: string): unknown => {
  try {
    return JSON.parse(Buffer.from(cursor, 'base64url').toString());
  } catch {
    return undefined;
  }
};

export const toAuditCursor = ({ at, id, transactionId }: AuditCursor) =>
  encode([at, transactionId, id]);

export const toAuditSaveCursor = ({ at, transactionId }: AuditSaveCursor) =>
  encode([at, transactionId]);

export const parseAuditCursor = (cursor: string) => {
  const parsed = entrySchema.safeParse(decode(cursor));

  if (!parsed.success) {
    throw new RangeError('before must be a nextCursor from readAuditLog.');
  }

  const [at, transactionId, id] = parsed.data;

  return { at, id, transactionId };
};

export const parseAuditSaveCursor = (cursor: string) => {
  const parsed = saveSchema.safeParse(decode(cursor));

  if (!parsed.success) {
    throw new RangeError('before must be a cursor from readAuditSaves.');
  }

  const [at, transactionId] = parsed.data;

  return { at, transactionId };
};

export const isAuditSaveCursor = (text: string) =>
  saveSchema.safeParse(decode(text)).success;
