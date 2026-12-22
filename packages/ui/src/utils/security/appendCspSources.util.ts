import type { CspDirectives } from './security.types';

type AppendCspSourcesArgs = {
  readonly additions: CspDirectives;
  readonly directives: CspDirectives;
};

export const appendCspSources = ({
  additions,
  directives,
}: AppendCspSourcesArgs) =>
  Object.fromEntries(
    Object.keys({ ...directives, ...additions }).map((name) => [
      name,
      [...new Set([...(directives[name] ?? []), ...(additions[name] ?? [])])],
    ]),
  );
