/**
 * Reads the declaration a rendered class sets for one property, outside any at-rule unless a `condition` is named, from rules `compileStylexRules` listed.
 */

import type { CompiledStylexRule } from './tests.types';

type ReadStylexDeclarationArgs = {
  readonly className: string | undefined;
  readonly condition?: string;
  readonly property: string;
  readonly pseudo?: string;
  readonly rules: readonly CompiledStylexRule[];
};

export const readStylexDeclaration = ({
  className = '',
  condition = '',
  property,
  pseudo = '',
  rules,
}: ReadStylexDeclarationArgs) => {
  const classNames = new Set(className.split(' '));

  return rules.find(
    (rule) =>
      classNames.has(rule.className) &&
      rule.condition === condition &&
      rule.property === property &&
      rule.pseudo === pseudo,
  )?.value;
};
