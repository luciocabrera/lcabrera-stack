// @vitest-environment jsdom

import { act } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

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
  readonly cspNonce?: string;
  readonly view?: string;
};

const render = ({ cspNonce, view = 'page' }: RenderArgs) => (
  <AppDocument key={view} rootData={{ cspNonce }}>
    {view}
  </AppDocument>
);

const hydrate = (args: RenderArgs) => {
  const served = new DOMParser().parseFromString(
    renderToString(render(args)),
    'text/html',
  );
  document.replaceChildren(served.documentElement);

  return act(async () => hydrateRoot(document, render(args)));
};

const metaNonce = () =>
  document.querySelector<HTMLElement>('meta[property="csp-nonce"]')?.nonce;

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('AppDocument in the browser', () => {
  it('keeps the nonce of the document when the root data brings another', async () => {
    const root = await hydrate({ cspNonce: 'of-the-page' });

    await act(async () => root.render(render({ cspNonce: 'of-a-navigation' })));

    expect(metaNonce()).toBe('of-the-page');

    await act(async () =>
      root.render(render({ cspNonce: 'of-a-navigation', view: 'error' })),
    );

    expect(document.body.textContent).toContain('error');
    expect(metaNonce()).toBe('of-the-page');

    await act(async () => root.unmount());
  });

  it('takes the nonce of the root data when the document has none', async () => {
    const root = await hydrate({});

    expect(metaNonce()).toBeUndefined();

    await act(async () =>
      root.render(render({ cspNonce: 'of-the-root-data' })),
    );

    expect(metaNonce()).toBe('of-the-root-data');

    await act(async () => root.unmount());
  });
});
