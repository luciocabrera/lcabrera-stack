// @vitest-environment jsdom

import type { ReactNode } from 'react';

import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import type { HelpLinkProps } from '#ui/components/HelpGuide';

import { HelpLink } from '#ui/components/HelpGuide';
import { linkItemStyles } from '#ui/components/NavLink/NavLink.stylex';
import { TranslationsProvider } from '#ui/contexts/TranslationsContext';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';

type RenderLinkArgs = {
  readonly props?: Partial<HelpLinkProps<TopicId>>;
  readonly wrap?: (children: ReactNode) => ReactNode;
};

type TopicId = 'export' | 'import';

const renderLink = ({
  props = {},
  wrap = (children) => children,
}: RenderLinkArgs = {}) => {
  render(
    <MemoryRouter>
      {wrap(<HelpLink<TopicId> helpPath='/help' topic='import' {...props} />)}
    </MemoryRouter>,
  );

  return screen.getByRole('link');
};

afterEach(cleanup);

describe('HelpLink', () => {
  it('points at the topic anchor of the guide', () => {
    expect(renderLink().getAttribute('href')).toBe('/help#import');
    cleanup();
    expect(
      renderLink({
        props: { helpPath: '/support/guide', topic: 'export' },
      }).getAttribute('href'),
    ).toBe('/support/guide#export');
  });

  it('opens in a new tab by default and says so', () => {
    const link = renderLink();

    expect([
      link.getAttribute('target'),
      link.getAttribute('rel'),
    ]).toStrictEqual(['_blank', 'noopener noreferrer']);
    expect(link.textContent).toBe('How do I do this? (Opens in a new tab)');
  });

  it('stays in this tab when opensInNewTab is false', () => {
    const link = renderLink({ props: { opensInNewTab: false } });

    expect(link.hasAttribute('target')).toBe(false);
    expect(link.textContent).toBe('How do I do this?');
  });

  it('flows inline with the text around it', () => {
    expect(
      hasStylexStyle({
        element: renderLink(),
        style: linkItemStyles.inline.link,
      }),
    ).toBe(true);
  });

  it('takes its label from the help translations or from children', () => {
    expect(
      renderLink({
        wrap: (children) => (
          <TranslationsProvider translations={{ help: { link: 'Help' } }}>
            {children}
          </TranslationsProvider>
        ),
      }).textContent,
    ).toBe('Help (Opens in a new tab)');
    cleanup();
    expect(
      renderLink({ props: { children: 'Read the guide' } }).textContent,
    ).toBe('Read the guide (Opens in a new tab)');
  });

  it('passes the other link props through', () => {
    expect(renderLink({ props: { id: 'import-help' } }).id).toBe('import-help');
  });
});
