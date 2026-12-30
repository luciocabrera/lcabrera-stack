import type { TablePresentation } from './resolveTablePresentation.util';

type HasTableCornerArgs = Pick<
  TablePresentation,
  'features' | 'layout' | 'viewSwitchKey'
>;

export const hasTableCorner = ({
  features,
  layout,
  viewSwitchKey,
}: HasTableCornerArgs) =>
  layout === 'static' && viewSwitchKey !== undefined && !features.toolbar;
