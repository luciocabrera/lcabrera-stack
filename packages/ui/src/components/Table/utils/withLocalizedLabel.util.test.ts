import { describe, expect, it } from 'vite-plus/test';

import { resolveTranslations } from '#ui/contexts/TranslationsContext/utils/resolveTranslations.util';

import { ACTIONS_COLUMN_KEY } from '../Table.constants';
import { withLocalizedLabel } from './withLocalizedLabel.util';

const translations = resolveTranslations({
  overrides: {
    aggregates: { sum: 'Suma' },
    table: { actions: 'Acciones' },
  },
});

const toActionsLabel = (label: string) =>
  withLocalizedLabel({
    column: { key: ACTIONS_COLUMN_KEY, label },
    translations,
  }).label;

describe('withLocalizedLabel', () => {
  it('names a measure by its function', () => {
    expect(
      withLocalizedLabel({
        column: {
          key: 'total:sum',
          label: 'Sum',
          measure: { fn: 'sum' as const },
        },
        translations,
      }).label,
    ).toBe('Suma');
  });

  it('keeps the axis value a measure is read under', () => {
    expect(
      withLocalizedLabel({
        column: {
          key: 'total:sum:2026',
          label: 'Sum · 2026',
          measure: { axisHeader: '2026', fn: 'sum' as const },
        },
        translations,
      }).label,
    ).toBe('Suma · 2026');
  });

  it('names the built-in actions column, not one the app labelled', () => {
    expect(toActionsLabel('Actions')).toBe('Acciones');
    expect(toActionsLabel('Tools')).toBe('Tools');
  });

  it('leaves every other column alone', () => {
    const column = { key: 'name', label: 'Nombre' };

    expect(withLocalizedLabel({ column, translations })).toBe(column);
    expect(
      withLocalizedLabel({ column: undefined, translations }),
    ).toBeUndefined();
  });
});
