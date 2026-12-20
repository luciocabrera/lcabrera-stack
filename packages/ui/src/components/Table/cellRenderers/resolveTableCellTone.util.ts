import type { TableCellPalette } from '#ui/components/Table/Table.types';
import type { ThemePreference } from '#ui/types/theme.types';

import {
  TABLE_CELL_BUILT_IN_TONES,
  TABLE_CELL_NEUTRAL_TONE,
} from './cellRenderers.constants';
import { readTableCellPaletteColors } from './readTableCellPaletteColors.util';

type ResolveTableCellToneArgs = {
  readonly isColor: (value: string) => boolean;
  readonly name: string;
  readonly palettes: readonly (TableCellPalette | undefined)[];
  readonly preference: ThemePreference;
};

export const resolveTableCellTone = ({
  isColor,
  name,
  palettes,
  preference,
}: ResolveTableCellToneArgs) => {
  for (const palette of palettes.toReversed()) {
    if (palette === undefined || !Object.hasOwn(palette, name)) continue;
    const colors = readTableCellPaletteColors({
      entry: palette[name],
      isColor,
      preference,
    });
    if (colors !== undefined) return colors;
  }

  return Object.hasOwn(TABLE_CELL_BUILT_IN_TONES, name)
    ? (TABLE_CELL_BUILT_IN_TONES[name] ?? TABLE_CELL_NEUTRAL_TONE)
    : TABLE_CELL_NEUTRAL_TONE;
};
