import type { FormLeaveGuardProps } from './FormLeaveGuard.types';

import { FormLeaveHost } from './FormLeaveHost/FormLeaveHost.component';
import { FormLeaveReport } from './FormLeaveReport/FormLeaveReport.component';

export const FormLeaveGuard = ({ anchorRef }: FormLeaveGuardProps) => (
  <FormLeaveHost>
    <FormLeaveReport anchorRef={anchorRef} />
  </FormLeaveHost>
);
