import { isEnclosedInParentheses } from './isEnclosedInParentheses.util';

export const formatNewTabHint = (hint: string) => {
  const text = hint.trim();

  if (text === '') {
    return '';
  }

  return isEnclosedInParentheses(text) ? ` ${text}` : ` (${text})`;
};
