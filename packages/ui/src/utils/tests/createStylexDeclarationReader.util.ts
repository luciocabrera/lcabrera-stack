/**
 * Compiles the StyleX modules a raw-source `import.meta.glob` loaded and returns a reader for the value a rendered element gets for one property, outside any at-rule unless a `condition` is named.
 * A dynamic StyleX value is a custom property the element carries inline, so the reader resolves it from the element's style.
 */

import { compileStylexRules } from './compileStylexRules.util';
import { readStylexDeclaration } from './readStylexDeclaration.util';

type ReadArgs = {
  readonly condition?: string;
  readonly element: HTMLElement;
  readonly property: string;
};

const CUSTOM_PROPERTY = /^var\((--[\w-]+)\)$/u;

export const createStylexDeclarationReader = async (
  sources: Readonly<Record<string, string>>,
) => {
  const rules = await compileStylexRules(
    Object.entries(sources).map(([path, source]) => ({
      path: path.replace(/^\/src\//u, ''),
      source,
    })),
  );

  return ({ condition, element, property }: ReadArgs) => {
    const declared = readStylexDeclaration({
      className: element.getAttribute('class') ?? undefined,
      condition,
      property,
      rules,
    });
    const name = CUSTOM_PROPERTY.exec(declared ?? '')?.[1] ?? '';

    return element.style.getPropertyValue(name) || declared;
  };
};
