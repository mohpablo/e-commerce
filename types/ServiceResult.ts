export type ValidationErrors = Record<string, string[]>;

export type ServiceResult<T = void> =
  | { success: true; data?: T }
  | { success: false; errors: ValidationErrors };
