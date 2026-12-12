import { z } from "zod";

export const advanceOrderSchema = z.object({
  id: z.string().min(1, "Invalid order."),
  status: z.enum(["PROCESSING", "SHIPPED"], { error: "Invalid order status." }),
});
