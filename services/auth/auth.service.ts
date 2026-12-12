import { auth, type AuthUser } from "@/lib/auth";
import {
  LoginInput,
  loginSchema,
  SignupInput,
  signupSchema,
} from "./auth.validation";
import { ServiceResult } from "@/types/ServiceResult";
import { getValidationErrors } from "@/helpers/validation";
import { headers } from "next/headers";

export async function signUp(input: SignupInput): Promise<ServiceResult> {
  const result = signupSchema.safeParse(input);

  if (!result.success) {
    return {
      success: false,
      errors: getValidationErrors(result.error),
    };
  }

  try {
    await auth.api.signUpEmail({
      body: {
        name: input.name,
        email: input.email,
        password: input.password,
      },
    });

    return {
      success: true,
    };
  } catch (error) {
    console.error("Sign-up failed:", error);
    return {
      success: false,
      errors: {
        _form: ["Something went wrong while creating your account."],
      },
    };
  }
}

export async function login(
  input: LoginInput,
): Promise<ServiceResult<AuthUser>> {
  const result = loginSchema.safeParse(input);

  if (!result.success) {
    return {
      success: false,
      errors: getValidationErrors(result.error),
    };
  }

  try {
    const session = await auth.api.signInEmail({
      body: {
        email: input.email,
        password: input.password,
      },
    });

    return {
      success: true,
      data: session.user,
    };
  } catch (error) {
    console.error("Sign-in failed:", error);
    return {
      success: false,
      errors: {
        _form: ["Something went wrong while signing in your account."],
      },
    };
  }
}

export async function signInWithGoogle() {
  return auth.api.signInSocial({
    body: {
      provider: "google",
      callbackURL: "/",
    },
  });
}

export async function logout(): Promise<ServiceResult> {
  try {
    await auth.api.signOut({
      headers: await headers(),
    });

    return {
      success: true,
    };
  } catch (error) {
    console.error("Sign-out failed:", error);
    return {
      success: false,
      errors: {
        _form: ["Something went wrong while signing out."],
      },
    };
  }
}
