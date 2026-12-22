import { NavLink } from '#ui/components/NavLink';

import type { HelpGuideRenderLinkArgs } from '../HelpGuide.types';

export const renderLink = <TId extends string>({
  link,
}: HelpGuideRenderLinkArgs<TId>) => (
  <NavLink to={link.to} variant='inline'>
    {link.label}
  </NavLink>
);
