import {
  PERMISSION_NAME_START,
  PERMISSION_NAME_WORD,
} from './permissions.constants.ts';

type AssertPermissionNameArgs = {
  readonly name: string;
  readonly part: 'action' | 'resource' | 'role';
};

export const assertPermissionName = ({
  name,
  part,
}: AssertPermissionNameArgs) => {
  const isSnakeCase =
    PERMISSION_NAME_START.test(name) &&
    name.split('_').every((word) => PERMISSION_NAME_WORD.test(word));

  if (!isSnakeCase) {
    throw new RangeError(
      `The ${part} "${name}" must be snake_case: lowercase letters and digits, words joined by one underscore, starting with a letter.`,
    );
  }
};
