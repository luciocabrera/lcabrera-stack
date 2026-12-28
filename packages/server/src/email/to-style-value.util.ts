import { escapeHtml } from './escape-html.util.ts';

const STYLE_VALUE = /^[\w #%(),.'"-]+$/;

type ToStyleValueArgs = {
  readonly name: string;
  readonly value: string;
};

export const toStyleValue = ({ name, value }: ToStyleValueArgs) => {
  if (!STYLE_VALUE.test(value)) {
    throw new RangeError(
      `${name} may hold only letters, digits, spaces and # % ( ) , . - _ ' ".`,
    );
  }

  return escapeHtml(value);
};
