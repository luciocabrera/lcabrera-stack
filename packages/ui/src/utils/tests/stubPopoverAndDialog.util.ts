/**
 * Gives jsdom's elements the popover, scroll and modal-dialog methods it lacks, so a suite can open the table's menus and drawers.
 */

import { vi } from 'vite-plus/test';

export const stubPopoverAndDialog = () => {
  Object.assign(HTMLElement.prototype, {
    hidePopover: vi.fn(),
    scrollTo: vi.fn(),
    showPopover: vi.fn(),
  });
  Object.assign(HTMLDialogElement.prototype, {
    close(this: HTMLDialogElement) {
      this.removeAttribute('open');
    },
    showModal(this: HTMLDialogElement) {
      this.setAttribute('open', '');
    },
  });
};
