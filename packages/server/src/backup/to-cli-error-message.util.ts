import { z } from 'zod';

type ToCliErrorMessageArgs = {
  readonly configPath: string;
  readonly error: unknown;
};

export const toCliErrorMessage = ({
  configPath,
  error,
}: ToCliErrorMessageArgs) => {
  if (error instanceof z.ZodError) {
    return `${configPath} is not a valid backup configuration:\n${z.prettifyError(error)}`;
  }

  if (error instanceof SyntaxError) {
    return `${configPath} is not valid JSON: ${error.message}`;
  }

  return error instanceof Error ? error.message : String(error);
};
