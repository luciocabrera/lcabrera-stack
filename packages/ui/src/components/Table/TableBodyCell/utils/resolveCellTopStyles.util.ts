import { tableBodyCellStyles } from '../TableBodyCell.stylex';

type ResolveCellTopStylesArgs = {
  readonly isTextContent?: boolean;
  readonly topRowHeight?: number;
};

export const resolveCellTopStyles = ({
  isTextContent = false,
  topRowHeight,
}: ResolveCellTopStylesArgs) => {
  if (topRowHeight === undefined) return [];

  return [
    isTextContent
      ? tableBodyCellStyles.topText(topRowHeight)
      : tableBodyCellStyles.topContent,
  ];
};
