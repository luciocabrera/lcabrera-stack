// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { linkItemStyles } from '#ui/components/NavLink/NavLink.stylex';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';

import { renderLink } from './renderLink.util';

afterEach(cleanup);

describe('renderLink', () => {
  it('draws an inline link to where the task is done', () => {
    render(
      <MemoryRouter>
        {renderLink({
          link: { label: 'Open the importer', to: '/import' },
          topic: { id: 'import', title: 'Import' },
        })}
      </MemoryRouter>,
    );

    const link = screen.getByRole('link', { name: 'Open the importer' });

    expect(link.getAttribute('href')).toBe('/import');
    expect(
      hasStylexStyle({ element: link, style: linkItemStyles.inline.link }),
    ).toBe(true);
  });
});
