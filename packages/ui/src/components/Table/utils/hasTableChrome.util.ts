import type { TableFeatures } from '../Table.types';

const CHROME_FREE_FEATURES: ReadonlySet<string> = new Set<keyof TableFeatures>([
  'details',
  'sortSign',
]);

export const hasTableChrome = (features: Required<TableFeatures>) =>
  Object.entries(features).some(
    ([name, isOn]) => isOn && !CHROME_FREE_FEATURES.has(name),
  );
