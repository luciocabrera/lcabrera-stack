import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { DevStyleXInject } from './DevStyleXInject.component';

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('DevStyleXInject in a production build', () => {
  it('renders no stylesheet link when no href is given', () => {
    vi.stubEnv('DEV', false);

    expect(renderToStaticMarkup(<DevStyleXInject />)).toBe('');
  });

  it('links the given stylesheet', () => {
    vi.stubEnv('DEV', false);

    expect(
      renderToStaticMarkup(
        <DevStyleXInject cssHref='/assets/stylex-abc.css' />,
      ),
    ).toBe('<link href="/assets/stylex-abc.css" rel="stylesheet"/>');
  });
});

describe('DevStyleXInject in development', () => {
  it('links the StyleX virtual stylesheet whatever href is given', () => {
    vi.stubEnv('DEV', true);

    expect(
      renderToStaticMarkup(
        <DevStyleXInject cssHref='/assets/stylex-abc.css' />,
      ),
    ).toBe('<link href="/virtual:stylex.css" rel="stylesheet"/>');
  });
});
