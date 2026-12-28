import { cleanup } from '@testing-library/react';
import { vi } from 'vite-plus/test';

const setDialogOpen = ({
  dialog,
  isOpen,
}: {
  readonly dialog: HTMLDialogElement;
  readonly isOpen: boolean;
}) => {
  Object.defineProperty(dialog, 'open', {
    configurable: true,
    value: isOpen,
    writable: true,
  });
  dialog.toggleAttribute('open', isOpen);
};

const setAllDialogsOpen = ({ isOpen }: { readonly isOpen: boolean }) => {
  const dialogs = document.querySelectorAll('dialog');

  for (const dialog of dialogs) {
    setDialogOpen({
      dialog: dialog as HTMLDialogElement,
      isOpen,
    });
  }
};

export const mockDialogElement = (shouldSetOpenOnShow = true) => {
  // oxlint-disable-next-line typescript-eslint/unbound-method -- Saving prototype methods for test teardown restoration (Oxlint rule: ESLint has no `typescript-eslint/` prefix, so it read this as unused)
  const savedClose = HTMLDialogElement.prototype.close;
  // oxlint-disable-next-line typescript-eslint/unbound-method -- Saving prototype methods for test teardown restoration (Oxlint rule: ESLint has no `typescript-eslint/` prefix, so it read this as unused)
  const savedShow = HTMLDialogElement.prototype.show;
  // oxlint-disable-next-line typescript-eslint/unbound-method -- Saving prototype methods for test teardown restoration (Oxlint rule: ESLint has no `typescript-eslint/` prefix, so it read this as unused)
  const savedShowModal = HTMLDialogElement.prototype.showModal;

  const closeMock = vi.fn(function closeDialog(this: HTMLDialogElement) {
    setAllDialogsOpen({ isOpen: false });
    this.dispatchEvent(new Event('close'));
  });
  const showMock = vi.fn(() => {
    if (shouldSetOpenOnShow) {
      setAllDialogsOpen({ isOpen: true });
    }
  });
  const showModalMock = vi.fn(() => {
    setAllDialogsOpen({ isOpen: true });
  });

  HTMLDialogElement.prototype.close = closeMock as HTMLDialogElement['close'];
  HTMLDialogElement.prototype.show = showMock as HTMLDialogElement['show'];
  HTMLDialogElement.prototype.showModal =
    showModalMock as HTMLDialogElement['showModal'];

  return {
    closeMock,
    restore: () => {
      cleanup();
      HTMLDialogElement.prototype.close = savedClose;
      HTMLDialogElement.prototype.show = savedShow;
      HTMLDialogElement.prototype.showModal = savedShowModal;
    },
    showMock,
    showModalMock,
  };
};
