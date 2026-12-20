import type { TableCellToneColors } from '#ui/components/Table/Table.types';
import type { ThemePreference } from '#ui/types/theme.types';

import { isTableCellParamsRecord } from './isTableCellParamsRecord.util';

type ReadTableCellPaletteColorsArgs = {
  readonly entry: unknown;
  readonly isColor: (value: string) => boolean;
  readonly preference: ThemePreference;
};

export const readTableCellPaletteColors = ({
  entry,
  isColor,
  preference,
}: ReadTableCellPaletteColorsArgs) => {
  const readPair = (pair: unknown): TableCellToneColors | undefined => {
    if (!isTableCellParamsRecord(pair)) return;
    const { background, text } = pair;
    if (
      typeof background !== 'string' ||
      typeof text !== 'string' ||
      !isColor(background) ||
      !isColor(text)
    )
      return;

    return { background, text };
  };

  if (!isTableCellParamsRecord(entry)) return;
  const light = readPair(entry.light);
  const dark = readPair(entry.dark);
  if (light === undefined || dark === undefined) return;

  const colorsByPreference = {
    dark,
    light,
    system: {
      background: `light-dark(${light.background}, ${dark.background})`,
      text: `light-dark(${light.text}, ${dark.text})`,
    },
  };

  return colorsByPreference[preference];
};
