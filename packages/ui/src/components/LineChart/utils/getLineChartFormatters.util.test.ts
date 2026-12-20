import { describe, expect, it } from 'vite-plus/test';

import { getLineChartFormatters } from './getLineChartFormatters.util';

const x = (value: Date | number) => `x${String(value)}`;
const y = (value: number) => `y${String(value)}`;

describe('getLineChartFormatters', () => {
  it('takes the format each axis names', () => {
    expect(
      getLineChartFormatters({
        locale: 'es',
        xAxis: { format: x },
        yAxis: { format: y },
      }),
    ).toEqual({ x, y });
  });

  it.each([
    { axes: { xAxis: {}, yAxis: undefined }, shape: 'has no format' },
    { axes: {}, shape: 'is missing' },
  ])('falls back to the default format when an axis $shape', ({ axes }) => {
    const plain = getLineChartFormatters({ ...axes, locale: undefined });
    const spanish = getLineChartFormatters({ ...axes, locale: 'es' });

    expect([plain.x(0.5), plain.y(0.5)]).toEqual(['0.5', '0.5']);
    expect([spanish.x(0.5), spanish.y(0.5)]).toEqual(['0,5', '0,5']);
  });
});
