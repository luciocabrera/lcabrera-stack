import { describe, expect, it } from 'vite-plus/test';

import { DEFAULT_LABELS } from '../LabelsContext.constants';
import { resolveLabels } from './resolveLabels.util';

describe('resolveLabels', () => {
  it('answers English when nothing is supplied', () => {
    expect(resolveLabels()).toStrictEqual(DEFAULT_LABELS);
  });

  it('replaces only the texts an override names', () => {
    const labels = resolveLabels({ common: { accept: 'Aceptar' } });

    expect(labels.common).toStrictEqual({
      ...DEFAULT_LABELS.common,
      accept: 'Aceptar',
    });
    expect(labels.form).toStrictEqual(DEFAULT_LABELS.form);
  });

  it('lets a text with a value in it choose its own word order', () => {
    const labels = resolveLabels({
      table: { create: (record) => `${record}: crear` },
    });

    expect(labels.table.create('Producto')).toBe('Producto: crear');
  });

  it('keeps the English text for a name passed as undefined', () => {
    const labels = resolveLabels({ common: { accept: undefined } });

    expect(labels.common.accept).toBe('Accept');
  });
});
