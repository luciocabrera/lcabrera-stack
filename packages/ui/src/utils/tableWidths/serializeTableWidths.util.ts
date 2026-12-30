import type { SavedTableWidths } from '#ui/types/globalSettings.types';

export const serializeTableWidths = (saved: SavedTableWidths) =>
  saved.join('.');
