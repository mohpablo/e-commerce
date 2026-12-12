import { z } from "zod";

export function getValidationErrors(
  error: z.ZodError,
): Record<string, string[]> {
  const flattened = z.flattenError(error);

  const errors = Object.fromEntries(
    Object.entries(flattened.fieldErrors).filter(
      ([, messages]) => Array.isArray(messages) && messages.length > 0,
    ),
  ) as Record<string, string[]>;

  if (flattened.formErrors.length) {
    errors._form = flattened.formErrors;
  }

  return errors;
}
