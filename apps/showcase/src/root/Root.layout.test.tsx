import { renderToStaticMarkup } from 'react-dom/server';
import { createRoutesStub } from 'react-router';
import { describe, expect, it } from 'vite-plus/test';

import { Layout } from './Root.layout';

const Stub = createRoutesStub([
  { Component: () => <Layout>content</Layout>, id: 'root', path: '/' },
]);

describe('root Layout', () => {
  it('puts the page transition on the document element', () => {
    expect(renderToStaticMarkup(<Stub />)).toMatch(
      /^<html[^>]*--x-viewTransitionName:root/u,
    );
  });
});
