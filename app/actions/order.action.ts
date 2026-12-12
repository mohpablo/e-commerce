"use server";
import { revalidatePath } from "next/cache";
import { authorizeAdmin } from "@/lib/admin";
import { advanceAdminOrder, cancelAdminStaleOrders, getStaleOrdersPreview, updateAdminOrderShipping } from "@/services/order/order.service";
import type { ValidationErrors } from "@/types/ServiceResult";

export type OrderActionState = { success?: boolean; errors?: ValidationErrors; message?: string };
export async function advanceOrder(_state: OrderActionState, data: FormData): Promise<OrderActionState> {
  const auth = await authorizeAdmin();
  if (!auth.authorized) return { errors: auth.errors };
  const id = data.get("id");
  try {
    const result = await advanceAdminOrder(id, data.get("status"), data.get("target"), data.get("updatedAt"));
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

export async function previewStaleOrders(id?: string) {
  const auth = await authorizeAdmin();
  if (!auth.authorized) return { success: false as const, errors: auth.errors };
  try {
    return await getStaleOrdersPreview(id);
  } catch (error) {
    console.error("Unable to count stale orders", error);
    return { success: false as const, errors: { _form: ["Unable to count stale orders. Please try again."] } };
  }
}

export async function cancelStaleOrders(input: { id?: string; cutoff: string; count: number }): Promise<OrderActionState> {
  const auth = await authorizeAdmin();
  if (!auth.authorized) return { errors: auth.errors };
  try {
    const result = await cancelAdminStaleOrders(input);
    if (!result.success) return { errors: result.errors };
    revalidatePath("/admin/orders");
    if (input.id) revalidatePath(`/admin/orders/${input.id}`);
    revalidatePath("/admin/customers");
    revalidatePath("/admin");
    revalidatePath("/orders");
    revalidatePath("/checkout/result");
    return { success: true, message: `Cancelled ${result.data?.count ?? 0} stale order(s).` };
  } catch (error) {
    console.error("Cancel stale orders failed", error);
    return { errors: { _form: ["Unable to cancel stale orders. Please try again."] } };
  }
}

export async function saveOrderShipping(_state: OrderActionState, data: FormData): Promise<OrderActionState> {
  const auth = await authorizeAdmin();
  if (!auth.authorized) return { errors: auth.errors };
  try {
    const result = await updateAdminOrderShipping(Object.fromEntries(data));
    if (!result.success) return { errors: result.errors };
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${data.get("id")}`);
    revalidatePath("/orders");
    return { success: true, message: "Shipping details updated." };
  } catch (error) {
    console.error("Update order shipping failed", error);
    return { errors: { _form: ["Unable to update shipping details. Please try again."] } };
  }
}
