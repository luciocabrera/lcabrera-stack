// @vitest-environment jsdom

import { cleanup, render } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { HelpGuide, HelpLink } from '#ui/components/HelpGuide';
import { TranslationsProvider } from '#ui/contexts/TranslationsContext';
import { listUnmarkedTexts } from '#ui/utils/tests/listUnmarkedTexts.util';
import { markTranslations } from '#ui/utils/tests/markTranslations.util';

const TranslatedHelp = () => (
  <TranslationsProvider translations={markTranslations()}>
    <HelpLink helpPath='/help' topic='import' />
    <HelpGuide
      topics={[
        {
          id: 'import',
          notes: ['«Note»'],
          steps: ['«Step»'],
          title: '«Import»',
        },
      ]}
    />
  </TranslationsProvider>
);

afterEach(cleanup);

describe('help translations', () => {
  it('takes every text the guide and the link add from the translations', () => {
    const Stub = createRoutesStub([{ Component: TranslatedHelp, path: '/' }]);
    const { container } = render(<Stub />);

    expect(container.textContent).toContain('«Topics»');
    expect(listUnmarkedTexts(container)).toStrictEqual([]);
  });
});
