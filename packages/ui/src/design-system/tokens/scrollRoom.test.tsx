// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import { AppDotted } from '#ui/components/AppDotted';
import { Modal } from '#ui/components/Modal';
import { SidePanelBody } from '#ui/components/SidePanel';
import { VirtualList } from '#ui/components/VirtualList';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';
import { mockDialogElement } from '#ui/utils/tests/mockDialogElement.util';

import { scrollRoom } from './scrollRoom.stylex';

const dialogMock: { restore: () => void } = { restore: () => {} };

beforeEach(() => {
  dialogMock.restore = mockDialogElement().restore;
});

afterEach(() => {
  cleanup();
  dialogMock.restore();
});

const countAreas = (container: ParentNode) =>
  [...container.querySelectorAll('*')].filter((element) =>
    hasStylexStyle({ element, style: scrollRoom.bothEdges }),
  ).length;

describe('scrollRoom', () => {
  it.each([true, false])(
    'is on both edges of a side panel body unless its content scrolls itself: %j',
    (hasScrollRoom) => {
      render(<SidePanelBody hasScrollRoom={hasScrollRoom}>Text</SidePanelBody>);
      const element = screen.getByTestId('side-panel-body');

      expect(hasStylexStyle({ element, style: scrollRoom.bothEdges })).toBe(
        hasScrollRoom,
      );
      expect(hasStylexStyle({ element, style: scrollRoom.measured })).toBe(
        true,
      );
    },
  );

  it('is on both edges of a side panel body that says nothing', () => {
    expect(
      countAreas(render(<SidePanelBody>Text</SidePanelBody>).container),
    ).toBe(1);
  });

  it('is on the dotted surface only where that is the scroll area', () => {
    expect(countAreas(render(<AppDotted>Text</AppDotted>).container)).toBe(0);
    expect(
      countAreas(render(<AppDotted hasScrollRoom>Text</AppDotted>).container),
    ).toBe(1);
  });

  it('is on the body of a dialog alone, not on the surface around it', () => {
    const { container } = render(
      <Modal isOpen onClose={vi.fn()} title='Details'>
        Text
      </Modal>,
    );

    expect(countAreas(container)).toBe(1);
  });

  it.each([true, false])(
    'is on the options of a list, filling its parent: %j',
    (shouldFillHeight) => {
      const { container } = render(
        <VirtualList
          dataState={{
            data: ['Argentina'],
            hasMore: false,
            isLoading: false,
            isLoadingMore: false,
          }}
          onChange={vi.fn()}
          shouldFillHeight={shouldFillHeight}
        />,
      );

      expect(countAreas(container)).toBe(1);
    },
  );
});
