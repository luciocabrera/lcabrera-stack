// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { hydrateServerMarkup } from '#ui/utils/tests/hydrateServerMarkup.util';
import { renderServerMarkup } from '#ui/utils/tests/renderServerMarkup.util';

import * as hooksBarrel from './';
import { useIsHydrated } from './useIsHydrated.hook';

const Probe = () => <output>{String(useIsHydrated())}</output>;

afterEach(() => {
  cleanup();
  document.body.replaceChildren();
});

describe('useIsHydrated', () => {
  it('is exported from the hooks barrel', () => {
    expect(hooksBarrel.useIsHydrated).toBe(useIsHydrated);
  });

  it('answers false on the server', () => {
    expect(renderToString(<Probe />)).toBe('<output>false</output>');
  });

  it('answers true in a tree rendered in the browser', () => {
    render(<Probe />);

    expect(screen.getByRole('status').textContent).toBe('true');
  });

  it('answers true once server markup is hydrated, with no hydration error', async () => {
    const container = renderServerMarkup(<Probe />);
    const { onRecoverableError, unmount } = await hydrateServerMarkup({
      container,
      tree: <Probe />,
    });

    expect(container.textContent).toBe('true');
    expect(onRecoverableError).not.toHaveBeenCalled();
    unmount();
  });
});
