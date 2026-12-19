import { createContext } from 'react';

import type { Labels } from './LabelsContext.types';

import { DEFAULT_LABELS } from './LabelsContext.constants';

export const LabelsContext = createContext<Labels>(DEFAULT_LABELS);

LabelsContext.displayName = 'LabelsContext';
