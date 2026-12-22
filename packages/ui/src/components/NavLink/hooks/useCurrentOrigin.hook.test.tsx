// @vitest-environment jsdom

import { cleanup, renderHook } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { useCurrentOrigin } from './useCurrentOrigin.hook';

afterEach(cleanup);

const OriginProbe = () => String(useCurrentOrigin());

describe('useCurrentOrigin', () => {
  it('reads the origin of the current page on the client', () => {
    const { result } = renderHook(() => useCurrentOrigin());

    expect(result.current).toBe(globalThis.location.origin);
  });

  it('knows no origin while rendering on the server', () => {
    expect(renderToString(<OriginProbe />)).toBe('undefined');
  });
});
