const PARENTHESIS = /[()]/gu;

export const isEnclosedInParentheses = (text: string) => {
  if (!text.startsWith('(')) return false;

  let depth = 0;

  for (const { 0: parenthesis, index } of text.matchAll(PARENTHESIS)) {
    depth += parenthesis === '(' ? 1 : -1;

    if (depth < 1) return index === text.length - 1;
  }

  return false;
};
