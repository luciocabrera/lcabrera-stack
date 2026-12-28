// @vitest-environment jsdom

import * as stylex from '@stylexjs/stylex';
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { ColorSwatch } from './ColorSwatch.component';
import { styles } from './ColorSwatch.stylex';

afterEach(cleanup);

const renderSwatch = (color: string) =>
  render(<ColorSwatch color={color} />).container.firstElementChild;

describe('ColorSwatch', () => {
  it('is filled with its colour and hidden from assistive technology', () => {
    const swatch = renderSwatch('#2f855a');

    expect(swatch?.getAttribute('style')).toContain('#2f855a');
    expect(swatch?.getAttribute('aria-hidden')).toBe('true');
  });

  it('is struck out for no colour', () => {
    const swatch = renderSwatch('');

    expect(swatch?.className).toBe(
      stylex.props(styles.swatch, styles.empty).className,
    );
    expect(swatch?.hasAttribute('style')).toBe(false);
  });
});
