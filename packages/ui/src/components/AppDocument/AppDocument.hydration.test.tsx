// @vitest-environment jsdom

import { act } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vite-plus/test';

vi.mock('react-router', async () => {
  const renderNothing = vi.fn();
  const actual =
    await vi.importActual<typeof import('react-router')>('react-router');

  return {
    ...actual,
    Links: renderNothing,
    Meta: renderNothing,
    Scripts: renderNothing,
    ScrollRestoration: renderNothing,
  };
});

import { AppDocument } from './AppDocument.component';

type RenderArgs = {
  readonly cspNonce: string;
  readonly view?: string;
};

const render = ({ cspNonce, view = 'page' }: RenderArgs) => (
  <AppDocument key={view} rootData={{ cspNonce }}>
    {view}
  </AppDocument>
);

const metaNonce = () =>
  document.querySelector<HTMLElement>('meta[property="csp-nonce"]')?.nonce;

describe('AppDocument in the browser', () => {
  it('keeps the nonce of the document when the root data brings another', async () => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    const served = new DOMParser().parseFromString(
      renderToString(render({ cspNonce: 'of-the-page' })),
      'text/html',
    );
    document.replaceChildren(served.documentElement);
    const root = await act(async () =>
      hydrateRoot(document, render({ cspNonce: 'of-the-page' })),
    );

    await act(async () => root.render(render({ cspNonce: 'of-a-navigation' })));

    expect(metaNonce()).toBe('of-the-page');

    await act(async () =>
      root.render(render({ cspNonce: 'of-a-navigation', view: 'error' })),
    );

    expect(document.body.textContent).toContain('error');
    expect(metaNonce()).toBe('of-the-page');

    await act(async () => root.unmount());
    vi.unstubAllGlobals();
  });
});
