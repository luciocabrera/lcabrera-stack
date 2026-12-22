import type { CspDirectives } from './security.types';

export const serializeCspDirectives = (directives: CspDirectives) =>
  Object.entries(directives)
    .map(([name, sources]) => [name, ...sources].join(' '))
    .join('; ');
