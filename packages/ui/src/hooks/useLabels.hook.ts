import { use } from 'react';

import { LabelsContext } from '#ui/contexts/LabelsContext/LabelsContext.context';

export const useLabels = () => use(LabelsContext);
