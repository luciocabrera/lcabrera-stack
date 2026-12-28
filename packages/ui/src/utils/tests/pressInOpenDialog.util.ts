/**
 * Waits until one dialog is open and presses the button with that text in it.
 */

import { fireEvent, waitFor } from '@testing-library/react';

export const pressInOpenDialog = async (name: string) => {
  const button = await waitFor(() => {
    const dialogs = document.querySelectorAll('dialog[open]');
    const match = [...(dialogs.item(0)?.querySelectorAll('button') ?? [])].find(
      ({ textContent }) => textContent === name,
    );

    if (match === undefined || dialogs.length !== 1) {
      throw new Error(`${dialogs.length} open dialogs, none with "${name}"`);
    }

    return match;
  });

  fireEvent.click(button);
};
