import { describe, expect, it } from 'vite-plus/test';

import { toControlProps } from './toControlProps.util';

const onClick = () => void 0;

describe('toControlProps', () => {
  it('keeps the router link props and drops what the navbar renders itself', () => {
    expect(
      toControlProps({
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

  it('keeps the button props and drops what the navbar renders itself', () => {
    expect(
      toControlProps({
        'aria-pressed': true,
        icon: 'icon',
        isDisabled: true,
        label: 'Theme',
        onClick,
        size: 'mini',
        type: 'button',
        variant: 'ghost',
      }),
    ).toEqual({
      'aria-pressed': true,
      isDisabled: true,
      onClick,
    });
  });
});
