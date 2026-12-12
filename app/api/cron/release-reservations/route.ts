import { orderRepository, RESERVATION_SWEEP_BATCH_SIZE } from "@/repositories/order.repository";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }

  const now = new Date();
  let released = 0;
  let mayHaveMore = true;
  for (let batch = 0; batch < 4 && Date.now() - now.getTime() < 20_000; batch++) {
    const result = await orderRepository.releaseExpiredReservations(undefined, now);
    released += result.released;
    mayHaveMore = result.examined === RESERVATION_SWEEP_BATCH_SIZE;
    if (!mayHaveMore) break;
  }
  return Response.json({ released, mayHaveMore });
}
