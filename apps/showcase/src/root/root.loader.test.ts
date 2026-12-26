import type { LoaderFunctionArgs } from 'react-router';

import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { APP_ID } from '@/constants/app.constants';

import { loader } from './root.loader';

const invokeLoader = (cookie = '') =>
  loader({
    request: new Request('http://localhost/', { headers: { Cookie: cookie } }),
  } as LoaderFunctionArgs);

describe('root loader', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('marks the eval dashboard on only when the flag is 1', () => {
    vi.stubEnv('EVALS_DASHBOARD', '1');

    expect(invokeLoader().isEvalsDashboardEnabled).toBe(true);

    vi.stubEnv('EVALS_DASHBOARD', '0');

    expect(invokeLoader().isEvalsDashboardEnabled).toBe(false);
  });

  it('answers in English until the reader saved a language the app offers', () => {
    expect([
      invokeLoader().language,
      invokeLoader(`${APP_ID}-language=es`).language,
      invokeLoader(`${APP_ID}-language=fr`).language,
    ]).toEqual(['en', 'es', 'en']);
  });

  it('gives the theme the reader saved while the app still has it', () => {
    expect([
      invokeLoader().theme,
      invokeLoader(`${APP_ID}-theme=dusk`).theme,
      invokeLoader(`${APP_ID}-theme=removed`).theme,
    ]).toEqual([undefined, 'dusk', undefined]);
  });
});
