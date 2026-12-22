import { NavLink } from '#ui/components/NavLink';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { HelpLinkProps } from './HelpLink.types';

export const HelpLink = <TId extends string>({
  children,
  helpPath,
  opensInNewTab = true,
  topic,
  ...props
}: HelpLinkProps<TId>) => {
  const { help } = useTranslations();

  return (
    <NavLink
      {...props}
      opensInNewTab={opensInNewTab}
      to={`${helpPath}#${topic}`}
      variant='inline'
    >
      {children ?? help.link}
    </NavLink>
  );
};
