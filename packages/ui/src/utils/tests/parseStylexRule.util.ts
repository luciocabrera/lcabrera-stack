type ParseClassRuleArgs = {
  readonly condition: string;
  readonly css: string;
};

const parseClassRule = ({ condition, css }: ParseClassRuleArgs) => {
  const open = css.indexOf('{');

  if (
    open === -1 ||
    !css.startsWith('.x') ||
    !css.endsWith('}') ||
    css.includes('{', open + 1)
  ) {
    return;
  }

  const body = css.slice(open + 1, -1);
  const colon = body.indexOf(':');

  if (colon === -1) return;

  const selector = css.slice(1, open);
  const classEnd = selector.search(/[.:]/u);
  const pseudoStart = selector.indexOf(':');

  return {
    className: classEnd === -1 ? selector : selector.slice(0, classEnd),
    condition,
    property: body.slice(0, colon),
    pseudo: pseudoStart === -1 ? '' : selector.slice(pseudoStart),
    value: body.slice(colon + 1),
  };
};

export const parseStylexRule = (css: string) => {
  if (!css.startsWith('@')) return parseClassRule({ condition: '', css });

  const open = css.indexOf('{');

  if (open === -1 || !css.endsWith('}')) return;

  return parseClassRule({
    condition: css.slice(0, open).trim(),
    css: css.slice(open + 1, -1),
  });
};
