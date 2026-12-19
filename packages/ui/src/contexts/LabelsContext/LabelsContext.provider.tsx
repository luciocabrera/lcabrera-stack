import type { LabelsProviderProps } from './LabelsContext.types';

import { LabelsContext } from './LabelsContext.context';
import { resolveLabels } from './utils/resolveLabels.util';

export const LabelsProvider = ({ children, labels }: LabelsProviderProps) => (
  <LabelsContext value={resolveLabels(labels)}>{children}</LabelsContext>
);
