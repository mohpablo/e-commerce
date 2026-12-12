"use server";

import { CheckoutErrors } from "@/types/checkout.type";
import { CheckoutInput } from "@/services/checkout/checkout.validation";
import { checkout } from "@/services/checkout/checkout.service";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/session";

export type CheckoutState = {
  errors?: CheckoutErrors;
};

export async function checkoutAction(
  _prevState: CheckoutState,
  formData: FormData,
): Promise<CheckoutState> {
  const raw = Object.fromEntries(formData);
  const data = raw as unknown as CheckoutInput;
  let user: Awaited<ReturnType<typeof getCurrentUser>>;
  try {
    user = await getCurrentUser();
  } catch (error) {
    console.error("Unable to load checkout session:", error);
    return {
      errors: { _form: ["Unable to access checkout. Please try again."] },
    };
  }
  if (!user) redirect(`/login?callbackUrl=${encodeURIComponent("/")}`);
  const publicKey = process.env.PAYMOB_PUBLIC_KEY;
  if (!publicKey) {
    return {
      errors: { _form: ["Configuration error: Missing public key."] },
    };
  }

  let result: Awaited<ReturnType<typeof checkout>>;
  try {
    result = await checkout(data, user, formData.get("pricingFingerprint"));
  } catch (error) {
    console.error("Checkout failed:", error);
    return {
      errors: {
        _form: [
          "Unable to complete checkout. Check your orders before trying again.",
        ],
      },
    };
  }

  if (!result.success) {
    if (result.errors.pricing) revalidatePath("/checkout");
    return {
      errors: result.errors,
    };
  }

  const clientSecret = result.data?.client_secret;
  if (!clientSecret) {
    return {
      errors: {
        _form: ["Failed to retrieve payment client secret."],
      },
    };
  }

  const paymobUrl = new URL("https://accept.paymob.com/unifiedcheckout");
  paymobUrl.searchParams.set("clientSecret", clientSecret);
  paymobUrl.searchParams.set("publicKey", publicKey);

  redirect(paymobUrl.toString());
}
