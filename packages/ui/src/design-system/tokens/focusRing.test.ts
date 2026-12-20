import { describe, expect, it } from 'vite-plus/test';

import { colors } from '#ui/design-system/tokens/colors.stylex';
import { compileStylexRules } from '#ui/utils/tests/compileStylexRules.util';

const INSET = '-2px';
const OUTSET = '2px';

const CASES = [
  {
    offset: INSET,
    path: 'components/Form/FormFields/FormFieldGroup/FormFieldGroup.stylex.ts',
    ring: 'borderFocus',
  },
  {
    offset: INSET,
    path: 'components/Form/fields/formInput.stylex.ts',
    ring: 'borderFocus',
  },
  {
    offset: INSET,
    path: 'components/Heatmap/HeatmapAxisLabels/HeatmapAxisLabels.stylex.ts',
    ring: 'textPrimary',
  },
  {
    offset: INSET,
    path: 'components/Tabs/TabsContent/TabsContent.stylex.ts',
    ring: 'borderFocus',
  },
  {
    offset: OUTSET,
    path: 'components/ToggleSwitch/ToggleSwitch.stylex.ts',
    ring: 'borderFocus',
  },
  {
    offset: INSET,
    path: 'components/VirtualSelect/VirtualSelectTrigger/VirtualSelectTrigger.stylex.ts',
    ring: 'borderFocus',
  },
  {
    offset: OUTSET,
    path: 'design-system/tokens/commons.stylex.ts',
    ring: 'borderFocus',
  },
  {
    offset: INSET,
    path: 'design-system/tokens/filters.stylex.ts',
    ring: 'borderFocus',
  },
] as const;

const DRAGGABLE_ROW =
  'components/DraggableList/DraggableListItem/DraggableListItem.stylex.ts';

const sources = import.meta.glob<string>(
  [
    '/src/components/**/*.stylex.ts',
    '/src/design-system/tokens/{commons,filters}.stylex.ts',
  ],
  { import: 'default', query: '?raw' },
);

const readRules = async (path: string) => {
  const source = await sources[`/src/${path}`]?.();

  if (source === undefined) throw new Error(`No module at ${path}`);

  return compileStylexRules([{ path, source }]);
};

describe('focus ring', () => {
  it.each(CASES)(
    'is a 2px $ring outline at $offset in $path',
    async ({ offset, path, ring }) => {
      const rules = await readRules(path);
      const valuesOf = (name: string) =>
        rules
          .filter(({ property }) => property === name)
          .map(({ value }) => value);

      expect(valuesOf('outline')).toContain(`2px solid ${colors[ring]}`);
      expect(new Set(valuesOf('outline-offset'))).toEqual(new Set([offset]));
    },
  );

  it('is not cut off above or below by a draggable row', async () => {
    const rules = await readRules(DRAGGABLE_ROW);

    expect(
      rules
        .filter(({ property }) => property.startsWith('overflow'))
        .map(({ property, value }) => [property, value]),
    ).toEqual([
      ['overflow-x', 'clip'],
      ['overflow-y', 'visible'],
    ]);
  });
});
