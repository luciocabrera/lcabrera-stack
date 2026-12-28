// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { ColorFieldSection } from './ColorFieldSection.component';
import { COLOR_FIELDS } from './ColorFieldSection.constants';

afterEach(cleanup);

describe('ColorFieldSection', () => {
  it('offers the palette with the green chosen, and another colour', () => {
    const Stub = createRoutesStub([
      { Component: ColorFieldSection, path: '/' },
    ]);

    render(<Stub />);

    expect(screen.getByRole('heading', { name: 'Color field' })).toBeTruthy();
    expect(
      screen.getByRole<HTMLInputElement>('radio', { name: 'Green' }).checked,
    ).toBe(true);
    expect(screen.getByLabelText('Another color')).toBeTruthy();
    expect(screen.getByText('Robin Vos')).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('gives each colour as six hexadecimal digits with a name of its own', () => {
    const [field] = COLOR_FIELDS;

    expect(field).toMatchObject({
      description: 'Pick the color people see beside the name.',
      label: 'Color',
      options: [
        { label: 'Green', value: '#2f855a' },
        { label: 'Blue', value: '#2b6cb0' },
        { description: 'Used by Sam', label: 'Pale yellow', value: '#fffde7' },
        { label: 'Red', value: '#c53030' },
        { label: 'Almost black', value: '#1a1a1a' },
      ],
    });
  });
});
