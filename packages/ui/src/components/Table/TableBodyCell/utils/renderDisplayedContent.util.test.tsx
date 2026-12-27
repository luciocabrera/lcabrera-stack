// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';

import { tableBodyCellStyles } from '../TableBodyCell.stylex';
import { renderDisplayedContent } from './renderDisplayedContent.util';

afterEach(cleanup);

describe('renderDisplayedContent', () => {
  it('returns custom content unchanged', () => {
    render(
      renderDisplayedContent({
        content: <strong>Custom content</strong>,
        dataType: 'string',
        hasCustomContent: true,
      }),
    );

    const custom = screen.getByText('Custom content');

    expect(custom.tagName).toBe('STRONG');
  });

  it('wraps rendered string content in a span with a title', () => {
    render(
      renderDisplayedContent({
        content: 'Alice',
        dataType: 'string',
        hasCustomContent: false,
      }),
    );

    expect(screen.getByTitle('Alice').textContent).toBe('Alice');
  });

  it.each([true, undefined])(
    'lets the text wrap in a card only, for isInCard %s',
    (isInCard) => {
      render(
        renderDisplayedContent({
          content: 'Alice',
          dataType: 'string',
          hasCustomContent: false,
          isInCard,
        }),
      );

      expect(
        hasStylexStyle({
          element: screen.getByTitle('Alice'),
          style: tableBodyCellStyles.textContentCards,
        }),
      ).toBe(isInCard === true);
    },
  );
});
