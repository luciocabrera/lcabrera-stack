import type { FormLeaveGuardProps } from '../FormLeaveGuard.types';

import { useReportUnsavedChanges } from './useReportUnsavedChanges.hook';

export const FormLeaveReport = ({ anchorRef }: FormLeaveGuardProps) => {
  useReportUnsavedChanges(anchorRef);

  return undefined;
};
