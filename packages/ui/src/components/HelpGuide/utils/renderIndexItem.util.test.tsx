// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';

import { styles } from '../HelpGuide.stylex';
import { renderIndexItem } from './renderIndexItem.util';

afterEach(cleanup);

describe('renderIndexItem', () => {
  it('draws an in-page link to the topic, named by its title', () => {
    render(
      renderIndexItem({
        href: '#import',
        topic: { id: 'import', title: 'Import a file' },
      }),
    );

    const link = screen.getByRole('link', { name: 'Import a file' });

    expect(link.getAttribute('href')).toBe('#import');
    expect(hasStylexStyle({ element: link, style: styles.anchor })).toBe(true);
  });
});
