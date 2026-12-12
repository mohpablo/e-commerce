import type { ValidationErrors } from "@/types/ServiceResult";

export function getFirstError(errors?: ValidationErrors): string | undefined {
  return errors ? Object.values(errors).flat()[0] : undefined;
}
