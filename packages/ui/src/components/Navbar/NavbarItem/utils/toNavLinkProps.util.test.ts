import { describe, expect, it } from 'vite-plus/test';

import { toNavLinkProps } from './toNavLinkProps.util';

describe('toNavLinkProps', () => {
  it('keeps the router link props and drops what the navbar renders itself', () => {
    expect(
      toNavLinkProps({
        'aria-label': 'View the site. Opens in a new tab',
        end: true,
        icon: 'icon',
        label: 'View the site',
        rel: 'noopener',
        size: 'sm',
        target: '_blank',
        to: '/',
        type: 'link',
        variant: 'ghost',
      }),
    ).toEqual({
      'aria-label': 'View the site. Opens in a new tab',
      end: true,
      rel: 'noopener',
      target: '_blank',
      to: '/',
    });
  });
});
