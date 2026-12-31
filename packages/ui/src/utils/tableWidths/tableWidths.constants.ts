export const TABLE_WIDTHS_COOKIE_KEY = 'table-widths';

/** The cookie travels with every request, so it has a ceiling of its own: about twenty tables of ten columns. Odd, because the length of a saved value always is. */
export const MAX_TABLE_WIDTHS_LENGTH = 1999;

export const TABLE_HASH_LENGTH = 5;
export const COLUMN_HASH_LENGTH = 4;
export const WIDTH_LENGTH = 4;

/** Browsers lay a table out in 64ths of a pixel, so this keeps the width they drew. */
export const WIDTH_UNITS_PER_PIXEL = 64;
