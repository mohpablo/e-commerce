import { z } from "zod";
import { checkoutSchema } from "../checkout/checkout.validation";

export const advanceOrderSchema = z.object({
  id: z.string().min(1, "Invalid order."),
  status: z.enum(["PENDING", "PROCESSING", "SHIPPED", "DELIVERED"], { error: "Invalid order status." }),
  target: z.enum(["CANCELLED", "PROCESSING", "SHIPPED", "DELIVERED"], { error: "Invalid order status." }),
  updatedAt: z.iso.datetime(),
});

export const shippingOrderSchema = checkoutSchema.extend({
  id: z.string().min(1, "Invalid order."),
  status: z.enum(["PENDING", "PROCESSING"]),
  updatedAt: z.iso.datetime(),
  name: z.string().trim().min(1, "Name is required").max(120),
  email: z.email("Enter a valid email address").max(254),
});

export const deleteStaleOrdersSchema = z.object({
  id: z.string().min(1).optional(),
  cutoff: z.iso.datetime(),
  count: z.number().int().positive().safe(),
});
