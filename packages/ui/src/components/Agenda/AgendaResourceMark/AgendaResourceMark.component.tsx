import * as stylex from '@stylexjs/stylex';

import { agendaStyles } from '#ui/components/Agenda/Agenda.stylex';
import { Avatar } from '#ui/components/Avatar';

import type { AgendaResourceMarkProps } from './AgendaResourceMark.types';

export const AgendaResourceMark = ({
  resource: { avatar, color, label },
}: AgendaResourceMarkProps) => {
  if (avatar !== undefined) {
    return (
      <Avatar
        color={color}
        customStylex={agendaStyles.headerAvatar}
        isDecorative
        name={avatar.name ?? label}
        size='sm'
        sizes={avatar.sizes}
        src={avatar.src}
        srcSet={avatar.srcSet}
      />
    );
  }

  return (
    color !== undefined && (
      <span aria-hidden='true' {...stylex.props(agendaStyles.marker(color))} />
    )
  );
};
