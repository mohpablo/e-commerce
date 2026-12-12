import type { ValidationErrors } from "@/types/ServiceResult";
import { getCurrentUser } from "@/lib/session";

export type AdminAuthResult =
  | {
      authorized: true;
      user: NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;
    }
  | {
      authorized: false;
      errors: ValidationErrors;
    };

export async function authorizeAdmin(): Promise<AdminAuthResult> {
  const user = await getCurrentUser();

  if (!user) {
    return {
      authorized: false,
      errors: {
        auth: ["Please log in."],
      },
    };
  }

  if (user.role !== "ADMIN") {
    return {
      authorized: false,
      errors: {
        auth: ["You are not authorized to perform this action."],
      },
    };
  }

  return {
    authorized: true,
    user,
  };
}
