// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { renderIntro } from './renderIntro.util';

afterEach(cleanup);

describe('renderIntro', () => {
  it('draws the intro as a paragraph', () => {
    render(
      renderIntro({
        intro: 'Bring rows in.',
        topic: { id: 'import', title: 'Import' },
      }),
    );

    expect(screen.getByText('Bring rows in.').tagName).toBe('P');
  });
});
