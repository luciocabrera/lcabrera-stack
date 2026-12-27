import { isAuditSaveCursor } from './audit-cursor.util.ts';

type IsAuditSavesCursorArgs = {
  /** Such as the text of a query parameter. */
  readonly text: null | string | undefined;
};

export const isAuditSavesCursor = ({ text }: IsAuditSavesCursorArgs) =>
  typeof text === 'string' && isAuditSaveCursor(text);
