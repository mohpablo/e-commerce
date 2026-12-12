import crypto from "node:crypto";
import { hmacKeys } from "@/constants/paymob";
import type { PaymobTransactionObject } from "@/types/payment.type";

export function matchesPaymobHmac(
  transaction: PaymobTransactionObject,
  receivedHmac: string,
  secret: string,
): boolean {
  let concatenatedString = "";

  for (const key of hmacKeys) {
    const value = key.split(".").reduce<unknown>((obj, part) => {
      if (obj === null || obj === undefined || typeof obj !== "object") {
        return undefined;
      }

      return (obj as Record<string, unknown>)[part];
    }, transaction);

    concatenatedString +=
      value !== undefined && value !== null ? String(value) : "";
  }

  const calculatedHmac = crypto
    .createHmac("sha512", secret)
    .update(concatenatedString)
    .digest("hex");

  const calculatedBuffer = Buffer.from(calculatedHmac, "hex");
  const receivedBuffer = Buffer.from(receivedHmac, "hex");

  if (
    receivedHmac.length !== 128 ||
    calculatedBuffer.length !== receivedBuffer.length
  ) {
    return false;
  }

  return crypto.timingSafeEqual(calculatedBuffer, receivedBuffer);
}
