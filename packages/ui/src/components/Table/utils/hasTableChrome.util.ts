import type { TableFeatures } from '../Table.types';

export const hasTableChrome = ({
  columnMenu,
  resize,
  settings,
  toolbar,
}: Required<TableFeatures>) => columnMenu || resize || settings || toolbar;
