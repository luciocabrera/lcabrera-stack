import { parseClassRule } from './parseClassRule.util';

export const parseStylexRule = (css: string) => {
  if (!css.startsWith('@')) return parseClassRule({ condition: '', css });

  const open = css.indexOf('{');

  if (open === -1 || !css.endsWith('}')) return;

  return parseClassRule({
    condition: css.slice(0, open).trim(),
    css: css.slice(open + 1, -1),
  });
};
