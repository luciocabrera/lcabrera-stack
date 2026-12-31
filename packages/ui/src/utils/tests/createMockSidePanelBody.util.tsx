import type { ReactNode } from 'react';

type MockSidePanelBodyProps = {
  readonly children: ReactNode;
  readonly hasScrollRoom?: boolean;
};

/** Stands in for `SidePanelBody` in a test, and shows whether it was told to keep the scroll bar's room. */
export const MockSidePanelBody = ({
  children,
  hasScrollRoom,
}: MockSidePanelBodyProps) => (
  <div data-room={String(hasScrollRoom)} data-testid='panel-body'>
    {children}
  </div>
);
