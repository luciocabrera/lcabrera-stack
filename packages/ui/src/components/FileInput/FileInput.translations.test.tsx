// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { FileInput } from '#ui/components/FileInput';
import { TranslationsProvider } from '#ui/contexts/TranslationsContext';
import { listUnmarkedTexts } from '#ui/utils/tests/listUnmarkedTexts.util';
import { markTranslations } from '#ui/utils/tests/markTranslations.util';

afterEach(cleanup);

describe('file input translations', () => {
  it('takes its button and empty texts from the translations', () => {
    const { container } = render(
      <TranslationsProvider translations={markTranslations()}>
        <FileInput aria-label='«Photo»' />
        <FileInput aria-label='«Photos»' multiple />
      </TranslationsProvider>,
    );

    expect(container.textContent).toBe(
      '«Choose file»«No file chosen»«Choose files»«No file chosen»',
    );
    expect(listUnmarkedTexts(container)).toStrictEqual([]);
  });

  it('shows a chosen name as it is, with no text of its own around it', () => {
    const { container } = render(
      <TranslationsProvider translations={markTranslations()}>
        <FileInput aria-label='«Photo»' />
      </TranslationsProvider>,
    );

    fireEvent.change(screen.getByLabelText('«Photo»'), {
      target: { files: [new File(['x'], '«front.png»')] },
    });

    expect(container.textContent).toBe('«Choose file»«front.png»');
  });
});
