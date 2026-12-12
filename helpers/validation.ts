import { z } from "zod";
import type { ValidationErrors } from "@/types/ServiceResult";

export function getValidationErrors(
  error: z.ZodError,
): ValidationErrors {
  const flattened = z.flattenError(error);

  const errors = Object.fromEntries(
    Object.entries(flattened.fieldErrors).filter(
      ([, messages]) => Array.isArray(messages) && messages.length > 0,
    ),
  ) as ValidationErrors;

  if (flattened.formErrors.length) {
    errors._form = flattened.formErrors;
  }

  return errors;
}
