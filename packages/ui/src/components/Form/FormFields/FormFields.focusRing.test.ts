import { describe, expect, it } from 'vite-plus/test';

import type { CompiledStylexRule } from '#ui/utils/tests/tests.types';

import { spacing } from '#ui/design-system/tokens/base.stylex';
import { compileStylexRules } from '#ui/utils/tests/compileStylexRules.util';

type ReadInsetArgs = {
  readonly path: string;
  readonly property: string;
};

type ValuesOfArgs = {
  readonly property: string;
  readonly rules: readonly CompiledStylexRule[];
};

const FOCUS_PSEUDOS = new Set([':focus', ':focus-visible', ':focus-within']);

const ROOT_PX = 16;

const CONTROLS = [
  'components/Form/fields/formInput.stylex.ts',
  'components/RadioOptionGroup/RadioOptionGroup.stylex.ts',
  'components/ToggleSwitch/ToggleSwitch.stylex.ts',
  'components/VirtualSelect/VirtualSelectTrigger/VirtualSelectTrigger.stylex.ts',
] as const;

const INSETS = [
  {
    path: 'components/Form/FormFields/FormFieldsList/FormFieldsList.stylex.ts',
    property: 'padding-bottom',
  },
  {
    path: 'components/Form/FormFields/FormFieldsList/FormFieldsList.stylex.ts',
    property: 'padding-top',
  },
  {
    path: 'components/Form/FormFields/FormFieldsList/FormFieldsList.stylex.ts',
    property: 'padding-inline',
  },
  {
    path: 'components/Form/FormFields/FormFieldTabs/FormFieldTabs.stylex.ts',
    property: 'padding-block',
  },
] as const;

const sources = import.meta.glob<string>(
  [
    '/src/components/**/*.stylex.ts',
    '/src/design-system/tokens/base.stylex.ts',
  ],
  { import: 'default', query: '?raw' },
);

const readSource = async (path: string) => {
  const source = await sources[`/src/${path}`]?.();

  if (source === undefined) throw new Error(`No module at ${path}`);

  return source;
};

const readRules = async (path: string) =>
  compileStylexRules([{ path, source: await readSource(path) }]);

const toPx = (length: string) => {
  const match = /^(-?\d*\.?\d+)(px|rem)?$/u.exec(length);

  if (match === null) return undefined;

  return Number(match[1]) * (match[2] === 'rem' ? ROOT_PX : 1);
};

const lengthsIn = (value: string) =>
  value
    .split(' ')
    .map((part) => toPx(part))
    .filter((px) => px !== undefined);

const largest = (values: readonly number[]) => Math.max(0, ...values);

const valuesOf = ({ property, rules }: ValuesOfArgs) =>
  rules.filter((rule) => rule.property === property).map((rule) => rule.value);

const readRingExtent = async (path: string) => {
  const rules = await readRules(path);
  const outline = largest(
    valuesOf({ property: 'outline', rules }).flatMap((value) =>
      lengthsIn(value).slice(0, 1),
    ),
  );
  const offset = largest(
    valuesOf({ property: 'outline-offset', rules }).flatMap((value) =>
      lengthsIn(value),
    ),
  );
  const halo = largest(
    valuesOf({
      property: 'box-shadow',
      rules: rules.filter((rule) => FOCUS_PSEUDOS.has(rule.pseudo)),
    })
      .filter((value) => !value.startsWith('inset'))
      .map((value) =>
        lengthsIn(value).reduce((sum, px) => sum + Math.abs(px), 0),
      ),
  );

  return Math.max(outline + offset, halo);
};

const readSpacingPx = async (value: string | undefined) => {
  const name = Object.entries(spacing).find(
    ([, token]) => token === value,
  )?.[0];
  const prefix = `${name ?? '-'}: '`;
  const source = await readSource('design-system/tokens/base.stylex.ts');
  const line = source
    .split('\n')
    .map((sourceLine) => sourceLine.trim())
    .find((sourceLine) => sourceLine.startsWith(prefix));
  const declared = line?.slice(prefix.length, line.indexOf("'", prefix.length));

  return toPx(declared ?? '') ?? 0;
};

const readInset = async ({ path, property }: ReadInsetArgs) => {
  const [value] = valuesOf({ property, rules: await readRules(path) });

  return readSpacingPx(value);
};

const ringExtents = await Promise.all(
  CONTROLS.map((path) => readRingExtent(path)),
);

describe('the form fields inset', () => {
  it('reads a ring that reaches outside every field control', () => {
    expect(ringExtents.every((extent) => extent > 0)).toBe(true);
  });

  it.each(INSETS)(
    'clears the widest focus ring with $property in $path',
    async (inset) => {
      expect(await readInset(inset)).toBeGreaterThanOrEqual(
        largest(ringExtents),
      );
    },
  );
});
