/**
 * Type parsers for a read whose rows leave the server: a `date` stays the day Postgres wrote, because the driver's own parser makes it midnight in the zone of this process, which is another day in a browser behind it.
 */

import type { CustomTypesConfig } from 'pg';

import { types } from 'pg';

const keepText = (text: string) => text;

const getTypeParser: CustomTypesConfig['getTypeParser'] = (oid, format) =>
  format !== 'binary' && Number(oid) === types.builtins.DATE
    ? keepText
    : types.getTypeParser(Number(oid), format);

export const DAY_TEXT_TYPES: CustomTypesConfig = { getTypeParser };
