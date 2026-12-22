import { join, resolve, sep } from 'node:path';

type ResolveInsideFolderArgs = {
  readonly folder: string;
  readonly label: string;
  readonly path: string;
};

export const resolveInsideFolder = ({
  folder,
  label,
  path,
}: ResolveInsideFolderArgs) => {
  const base = resolve(folder);
  const target = resolve(base, path);

  if (!target.startsWith(join(base, sep))) {
    throw new TypeError(
      `${label} must name a file inside ${base}; it is ${JSON.stringify(path)}.`,
    );
  }

  return target;
};
