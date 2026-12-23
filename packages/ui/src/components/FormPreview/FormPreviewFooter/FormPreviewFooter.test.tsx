// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { buttonStyles } from '#ui/components/Button/Button.stylex';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';

import { FormPreviewFooter } from './FormPreviewFooter.component';

const renderFooter = () => {
  const router = createMemoryRouter(
    [
      {
        action: () => ({}),
        element: (
          <FormPreviewFooter
            action={undefined}
            formData={new FormData()}
            keepEditingLabel='Keep editing'
            onClose={() => {}}
            saveChoices={[{ label: 'Save draft' }, { label: 'Publish' }]}
            shouldCloseOnSave={false}
          />
        ),
        path: '/edit',
      },
    ],
    { initialEntries: ['/edit'] },
  );

  render(<RouterProvider router={router} />);
};

afterEach(cleanup);

describe('FormPreviewFooter', () => {
  it('draws every button with a visible edge, the last save choice as primary', () => {
    renderFooter();

    const variants = ['Keep editing', 'Save draft', 'Publish'].map((name) => {
      const button = screen.getByRole('button', { name });

      return (['ghost', 'outline', 'primary'] as const).filter((variant) =>
        hasStylexStyle({
          element: button,
          style: buttonStyles.variant[variant],
        }),
      );
    });

    expect(variants).toStrictEqual([['outline'], ['outline'], ['primary']]);
  });
});
