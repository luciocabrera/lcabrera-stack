/**
 * A logged bigint or numeric can hold more digits than a JavaScript number keeps, and
 * writing the rounded value back would corrupt it. Such a number is answered as text, the
 * way `pg` answers those column types.
 */

const SAFE_DIGITS = 15;

type ReviverArgs = [
  key: string,
  value: unknown,
  context?: { readonly source?: string },
];

export const parseLoggedJson = (text: string): unknown =>
  JSON.parse(text, (...[, value, context]: ReviverArgs) => {
    const source = String(context?.source);

    return typeof value === 'number' &&
      source.replaceAll(/\D/g, '').length > SAFE_DIGITS
      ? source
      : value;
  });
