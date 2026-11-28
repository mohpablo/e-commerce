import { NextResponse } from "next/server";
import { PaymobWebhookPayload } from "@/types/payment.type";
import { verifyPaymobHmac } from "@/services/payment/payment.service";
import { handlePaymobWebhook } from "@/services/order/order.service";

export async function POST(req: Request) {
  try {
    const body: PaymobWebhookPayload = await req.json();

    const transaction = body.obj;
    const receivedHmac = new URL(req.url).searchParams.get("hmac");

    if (!transaction || !receivedHmac) {
      return NextResponse.json(
        { error: "Invalid payload format" },
        { status: 400 },
      );
    }

    const verified = await verifyPaymobHmac(transaction, receivedHmac);

    if (!verified) {
      return NextResponse.json(
        { error: "Invalid HMAC signature" },
        { status: 401 },
      );
    }

    const result = await handlePaymobWebhook(transaction);

    return NextResponse.json(result.body, { status: result.status });
  } catch {
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}