import type { ValidationErrors } from "@/types/ServiceResult";

export const ORDER_CHANGED_ERROR = "The order changed. Refresh the page and try again.";

export function getFirstError(errors?: ValidationErrors): string | undefined {
  return errors ? Object.values(errors).flat()[0] : undefined;
}
