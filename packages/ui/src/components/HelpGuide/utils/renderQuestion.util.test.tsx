// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';

import { styles } from '../HelpGuide.stylex';
import { renderQuestion } from './renderQuestion.util';

afterEach(cleanup);

describe('renderQuestion', () => {
  it('draws the question as a heading at its level, then the answer', () => {
    const { container } = render(
      renderQuestion({
        headingLevel: 4,
        question: { answer: 'Comma-separated.', question: 'Which format?' },
        topic: { id: 'export', title: 'Export' },
      }),
    );

    const heading = screen.getByRole('heading', {
      level: 4,
      name: 'Which format?',
    });

    expect(screen.getByText('Comma-separated.').tagName).toBe('P');
    expect(container.firstElementChild?.lastElementChild?.textContent).toBe(
      'Comma-separated.',
    );
    expect(heading.tagName).toBe('H4');
    expect(
      hasStylexStyle({
        element: container.firstElementChild as Element,
        style: styles.question,
      }),
    ).toBe(true);
  });
});
