import { screen } from '@testing-library/react';

export const readShownKeys = () =>
  screen
    .queryAllByRole('cell')
    .filter((cell) => cell.dataset.columnKey === 'id')
    .map((cell) => cell.textContent);
