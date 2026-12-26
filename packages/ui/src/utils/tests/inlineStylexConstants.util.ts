/**
 * Puts the value of every `stylex.defineConsts` constant where the compiled rules refer to it.
 * The StyleX plugin does this when it writes the final CSS, so code compiled one module at a time still holds the references.
 */

const CONSTANT = /constKey: "([\w-]+)",\s+constVal: "([^"]+)"/gu;

export const inlineStylexConstants = (code: string) =>
  code
    .matchAll(CONSTANT)
    .reduce(
      (inlined, [, key = '', value = '']) =>
        inlined.replaceAll(`var(--${key})`, () => value),
      code,
    );
