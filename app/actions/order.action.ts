"use server";
import { revalidatePath } from "next/cache";
import { authorizeAdmin } from "@/lib/admin";
import { advanceAdminOrder } from "@/services/order/order.service";
import type { ValidationErrors } from "@/types/ServiceResult";

export type OrderActionState = { success?: boolean; errors?: ValidationErrors; message?: string };
export async function advanceOrder(_state: OrderActionState, data: FormData): Promise<OrderActionState> {
  const auth = await authorizeAdmin();
  if (!auth.authorized) return { errors: auth.errors };
  const id = data.get("id");
  try {
    const result = await advanceAdminOrder(id, data.get("status"));
    if (!result.success) return { errors: result.errors };
    if (!result.data) return { errors: { _form: ["Unable to update the order."] } };
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${id}`);
    revalidatePath("/admin/customers");
    revalidatePath("/admin");
    revalidatePath("/orders");
    return { success: true, message: `Order marked ${result.data.status.toLowerCase()}.` };
  } catch (error) {
    console.error("Update order failed", error);
    return { errors: { _form: ["Unable to update the order. Please try again."] } };
  }
}
