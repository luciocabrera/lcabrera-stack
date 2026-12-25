import * as stylex from '@stylexjs/stylex';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, expectTypeOf, it, vi } from 'vite-plus/test';

import { scrollProgressStyles } from '#ui/components/ScrollProgress';
import { pageTransitionStyles } from '#ui/design-system/tokens/pageTransition.stylex';
import { stickyHeaderStyles as header } from '#ui/design-system/tokens/stickyHeader.stylex';

import { bandTheme } from './AppDocument.fixtures.stylex';

vi.mock('#ui/components/DevStyleXInject', () => ({
  DevStyleXInject: ({ cssHref }: { readonly cssHref?: string }) => (
    <link data-testid='stylex-css' href={cssHref} rel='stylesheet' />
  ),
}));

// Meta/Links/Scripts/ScrollRestoration all read React Router's internal
// framework context and throw ("You must render this element inside a
// <HydratedRouter> element") outside a real router — mocked here the same
// way this codebase already mocks <Outlet> when testing components that use
// it outside a live router (see Root.component.test.tsx/AppShell's test).
vi.mock('react-router', async () => {
  const actual =
    await vi.importActual<typeof import('react-router')>('react-router');

  return {
    ...actual,
    Links: () => <link data-testid='links' rel='stylesheet' />,
    Meta: () => <meta data-testid='meta' />,
    Scripts: ({ nonce }: { readonly nonce?: string }) => (
      <script data-nonce={nonce} data-testid='scripts' />
    ),
    ScrollRestoration: ({ nonce }: { readonly nonce?: string }) => (
      <script data-nonce={nonce} data-testid='scroll-restoration' />
    ),
  };
});

import type { AppDocumentProps } from './AppDocument.types';

import { AppDocument } from './AppDocument.component';

// Rendered via renderToStaticMarkup rather than @testing-library/react's
// render(): this component's root is <html>, which isn't valid to mount
// inside the container div render() appends to document.body.
describe('AppDocument', () => {
  it('renders children inside the body', () => {
    const html = renderToStaticMarkup(
      <AppDocument stylexCssHref='/stylex.css'>
        <div id='app-root'>App content</div>
      </AppDocument>,
    );

    expect(html).toContain('<div id="app-root">App content</div>');
  });

  it('declares English when no lang is given', () => {
    const html = renderToStaticMarkup(
      <AppDocument>
        <div />
      </AppDocument>,
    );

    expect(html).toContain('<html lang="en">');
  });

  it('declares the language the app passes', () => {
    const html = renderToStaticMarkup(
      <AppDocument lang='es'>
        <div />
      </AppDocument>,
    );

    expect(html).toContain('<html lang="es">');
  });

  it("declares the root loader's language, unless the app passes one", () => {
    const rootData = { language: 'nl' };

    expect(
      renderToStaticMarkup(
        <AppDocument rootData={rootData}>
          <div />
        </AppDocument>,
      ),
    ).toContain('<html lang="nl">');
    expect(
      renderToStaticMarkup(
        <AppDocument lang='es' rootData={rootData}>
          <div />
        </AppDocument>,
      ),
    ).toContain('<html lang="es">');
  });

  it('styles the html element with customStylex', () => {
    const html = renderToStaticMarkup(
      <AppDocument customStylex={header.root} lang='en'>
        <div />
      </AppDocument>,
    );

    expect(html).toContain(
      `<html lang="en" class="${stylex.props(header.root).className ?? ''}">`,
    );
  });

  it('styles the html element with a theme next to a style in customStylex', () => {
    const children = <div />;
    const html = renderToStaticMarkup(
      <AppDocument customStylex={[header.root, bandTheme]}>
        {children}
      </AppDocument>,
    );

    expect(html).toContain(
      `<html lang="en" class="${stylex.props(header.root, bandTheme).className ?? ''}">`,
    );
    expect(stylex.props(bandTheme).className).toBeTruthy();
  });

  it('keeps every style of the recipes a reading page puts on the html element', () => {
    const recipes = [
      header.root,
      scrollProgressStyles.scope,
      pageTransitionStyles.root,
    ] as const;
    const composed = stylex.props(recipes).className?.split(' ');
    const html = renderToStaticMarkup(
      <AppDocument customStylex={recipes} lang='en'>
        <div />
      </AppDocument>,
    );

    expect(composed).toEqual(
      expect.arrayContaining(
        recipes.flatMap(
          (recipe) => stylex.props(recipe).className?.split(' ') ?? [],
        ),
      ),
    );
    expect(html).toContain(`class="${composed?.join(' ') ?? ''}"`);
  });

  it('types customStylex to take a theme among the styles, and nothing that is not StyleX', () => {
    expectTypeOf([header.root, bandTheme]).toExtend<
      AppDocumentProps['customStylex']
    >();
    expectTypeOf<readonly ['p-4']>().not.toExtend<
      AppDocumentProps['customStylex']
    >();
  });

  it('passes stylexCssHref through to DevStyleXInject', () => {
    const html = renderToStaticMarkup(
      <AppDocument stylexCssHref='/dist/stylex-abc123.css'>
        <div />
      </AppDocument>,
    );

    expect(html).toContain('href="/dist/stylex-abc123.css"');
  });

  it('omits the csp-nonce meta tag when rootData has no cspNonce', () => {
    const html = renderToStaticMarkup(
      <AppDocument stylexCssHref='/stylex.css'>
        <div />
      </AppDocument>,
    );

    expect(html).not.toContain('csp-nonce');
  });

  it('renders the csp-nonce meta tag and threads the nonce to Scripts/ScrollRestoration when rootData has a cspNonce', () => {
    const html = renderToStaticMarkup(
      <AppDocument
        rootData={{ cspNonce: 'nonce-123' }}
        stylexCssHref='/stylex.css'
      >
        <div />
      </AppDocument>,
    );

    expect(html).toContain('property="csp-nonce"');
    expect(html.match(/data-nonce="nonce-123"/g)?.length).toBe(2);
  });
});
