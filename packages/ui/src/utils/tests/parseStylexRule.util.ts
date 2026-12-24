import { parseClassRule } from './parseClassRule.util';

export const parseStylexRule = (css: string) => {
  const conditions: string[] = [];
  let rule = css;

  while (rule.startsWith('@')) {
    const open = rule.indexOf('{');

    if (open === -1 || !rule.endsWith('}')) return;

    conditions.push(rule.slice(0, open).trim());
    rule = rule.slice(open + 1, -1);
  }

  return parseClassRule({ condition: conditions.join(' '), css: rule });
};
