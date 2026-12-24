import type { AriaAttributes } from 'react';

const VALID_VALUES: ReadonlySet<AriaAttributes['aria-invalid']> = new Set([
  false,
  'false',
  undefined,
]);

export const isAriaInvalid = (value: AriaAttributes['aria-invalid']) =>
  !VALID_VALUES.has(value);
