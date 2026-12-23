// @vitest-environment jsdom

import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, expectTypeOf, it } from 'vite-plus/test';

import type { NewTabLinkProps } from '#ui/components/NewTabLink';

import { NewTabLink } from '#ui/components/NewTabLink';
import { styles as textStyles } from '#ui/components/Text/Text.stylex';
import { TranslationsProvider } from '#ui/contexts/TranslationsContext';
import { accessibility } from '#ui/design-system/tokens/commons.stylex';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';

afterEach(cleanup);

const HREF = 'https://example.com/docs';

describe('NewTabLink', () => {
  it('opens a new tab without the opener or the referrer, with no provider mounted', () => {
    render(<NewTabLink href={HREF}>Docs</NewTabLink>);
    const link = screen.getByRole('link');

    expect(link.getAttribute('href')).toBe(HREF);
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('adds extra rel values to the defaults', () => {
    render(
      <NewTabLink href={HREF} rel='external noopener'>
        Docs
      </NewTabLink>,
    );

    expect(screen.getByRole('link').getAttribute('rel')).toBe(
      'noopener noreferrer external',
    );
  });

  it('ends its text and its accessible name with a visually hidden English hint', () => {
    render(<NewTabLink href={HREF}>Docs</NewTabLink>);
    const link = screen.getByRole('link', {
      name: /^Docs ?\(opens in a new tab\)$/u,
    });
    const hint = within(link).getByText('(opens in a new tab)');

    expect(link.textContent).toBe('Docs (opens in a new tab)');
    expect(
      hasStylexStyle({ element: hint, style: accessibility.visuallyHidden }),
    ).toBe(true);
    expect(
      hasStylexStyle({ element: link, style: accessibility.visuallyHidden }),
    ).toBe(false);
  });

  it('reads the hint from the translations when a provider is mounted', () => {
    render(
      <TranslationsProvider
        translations={{ navigation: { opensInNewTab: 'Opens elsewhere' } }}
      >
        <NewTabLink href={HREF}>Docs</NewTabLink>
      </TranslationsProvider>,
    );

    expect(
      screen.getByRole('link', { name: /^Docs ?\(Opens elsewhere\)$/u })
        .textContent,
    ).toBe('Docs (Opens elsewhere)');
  });

  it('takes the hint prop over the translations', () => {
    render(
      <TranslationsProvider
        translations={{ navigation: { opensInNewTab: 'Opens elsewhere' } }}
      >
        <NewTabLink hint='New window' href={HREF}>
          Docs
        </NewTabLink>
      </TranslationsProvider>,
    );

    expect(
      screen.getByRole('link', { name: /^Docs ?\(New window\)$/u }).textContent,
    ).toBe('Docs (New window)');
  });

  it.each([
    'opens in a new tab',
    ' (opens in a new tab)',
    '(opens in a new tab) ',
  ])(
    'separates the hint %j from the text and from an aria-label the same way, once',
    (hint) => {
      render(
        <>
          <NewTabLink hint={hint} href={HREF}>
            Book now
          </NewTabLink>
          <NewTabLink aria-label='Book now' hint={hint} href={HREF}>
            <span aria-hidden>icon</span>
          </NewTabLink>
        </>,
      );
      const [hidden, labelled] = screen.getAllByRole('link', {
        name: /^Book now ?\(opens in a new tab\)$/u,
      });

      expect(hidden?.textContent).toBe('Book now (opens in a new tab)');
      expect(labelled?.getAttribute('aria-label')).toBe(
        'Book now (opens in a new tab)',
      );
    },
  );

  it('appends the hint to an aria-label in parentheses', () => {
    render(
      <NewTabLink aria-label='Read the docs' href={HREF}>
        Docs
      </NewTabLink>,
    );

    expect(
      screen.getByRole('link', { name: 'Read the docs (opens in a new tab)' }),
    ).toBeDefined();
  });

  it('renders the hint through renderHint when given', () => {
    render(
      <NewTabLink
        hint='New window'
        href={HREF}
        renderHint={(hint) => <em>[{hint}]</em>}
      >
        Docs
      </NewTabLink>,
    );
    const link = screen.getByRole('link', { name: 'Docs[New window]' });

    expect(within(link).getByText('[New window]').tagName).toBe('EM');
    expect(within(link).queryByText('New window')).toBeNull();
  });

  it('applies customStylex and passes other anchor attributes through', () => {
    render(
      <NewTabLink
        customStylex={textStyles.weight.bold}
        href={HREF}
        id='docs-link'
      >
        Docs
      </NewTabLink>,
    );
    const link = screen.getByRole('link');

    expect(link.id).toBe('docs-link');
    expect(
      hasStylexStyle({ element: link, style: textStyles.weight.bold }),
    ).toBe(true);
  });

  it('takes no className, style or target, which customStylex and the link replace', () => {
    expectTypeOf<NewTabLinkProps>().not.toHaveProperty('className');
    expectTypeOf<NewTabLinkProps>().not.toHaveProperty('style');
    expectTypeOf<NewTabLinkProps>().not.toHaveProperty('target');
  });
});
