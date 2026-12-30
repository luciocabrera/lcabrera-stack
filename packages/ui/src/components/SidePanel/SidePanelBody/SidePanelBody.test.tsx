// @vitest-environment jsdom

import type { ComponentProps } from 'react';

import { cleanup, render, screen } from '@testing-library/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import { mockDialogElement } from '#ui/utils/tests/mockDialogElement.util';
import { stubResizeObserver } from '#ui/utils/tests/stubResizeObserver.util';

import { SidePanel } from '../SidePanel.component';
import { SidePanelBody } from './SidePanelBody.component';

type PanelProps = Partial<ComponentProps<typeof SidePanel>>;

const dialogMock: { restore: () => void } = { restore: () => {} };

beforeEach(() => {
  dialogMock.restore = mockDialogElement().restore;
});

afterEach(() => {
  cleanup();
  dialogMock.restore();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const renderLongPanel = (props: PanelProps = {}) => {
  const { resize } = stubResizeObserver();

  vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(300);
  vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockReturnValue(900);
  render(
    <SidePanel isOpen isPinned={false} {...props}>
      <h2 id='details'>Details</h2>
      <SidePanelBody>Long text</SidePanelBody>
    </SidePanel>,
  );
  resize();

  return screen.getByTestId('side-panel-body');
};

const namesOf = (body: HTMLElement) => ({
  label: body.getAttribute('aria-label'),
  labelledBy: body.getAttribute('aria-labelledby'),
});

describe('SidePanelBody', () => {
  it('is plain, with no tab stop, while its content fits', () => {
    render(
      <SidePanelBody>
        <p>Panel body content</p>
      </SidePanelBody>,
    );

    const body = screen.getByTestId('side-panel-body');

    expect(body.textContent).toBe('Panel body content');
    expect(body.hasAttribute('tabindex')).toBe(false);
    expect(body.hasAttribute('role')).toBe(false);
  });

  it.each([true, false])(
    'is a tab stop named as the panel once it overflows, pinned: %j',
    (isPinned) => {
      const labelled = renderLongPanel({
        'aria-labelledby': 'details',
        isPinned,
      });

      expect(labelled.tabIndex).toBe(0);
      expect(labelled.getAttribute('role')).toBe('group');
      expect(namesOf(labelled).labelledBy).toBe('details');

      cleanup();

      expect(
        namesOf(renderLongPanel({ 'aria-label': 'Filters', isPinned })),
      ).toEqual({ label: 'Filters', labelledBy: null });
    },
  );

  it('takes the name a pinned panel has by itself', () => {
    const body = renderLongPanel({ isPinned: true });

    expect(namesOf(body).label).toBe(
      screen.getByTestId('side-panel').getAttribute('aria-label'),
    );
    expect(namesOf(body).label).toBeTruthy();
  });
});
