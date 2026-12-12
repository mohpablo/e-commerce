"use client";

import { useActionState, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { advanceOrder, deleteStaleOrders, previewStaleOrders, saveOrderShipping, type OrderActionState } from "@/app/actions/order.action";
import { getFirstError, ORDER_CHANGED_ERROR } from "@/helpers/errors";
import type { ValidationErrors } from "@/types/ServiceResult";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertDialog, AlertDialogClose, AlertDialogContent, AlertDialogDescription, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { AdminRowActions } from "@/components/admin/AdminTable";

type Status = "PENDING" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED";
type Target = Exclude<Status, "PENDING">;

const transitions: Record<Status, Target[]> = {
  PENDING: ["CANCELLED"],
  PROCESSING: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["PROCESSING", "DELIVERED", "CANCELLED"],
  DELIVERED: ["SHIPPED"],
  CANCELLED: [],
};

function orderChanged(errors?: ValidationErrors) {
  return errors?._form?.includes(ORDER_CHANGED_ERROR) ?? false;
}

function displayError(errors?: ValidationErrors) {
  return orderChanged(errors)
    ? "The order changed. Review the latest details before trying again."
    : getFirstError(errors);
}

export function AdvanceOrder({ id, status, updatedAt }: { id: string; status: Status; updatedAt: string }) {
  const router = useRouter();
  const [target, setTarget] = useState<Target | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [showErrors, setShowErrors] = useState(false);
  const [state, action, pending] = useActionState(async (previous: OrderActionState, data: FormData) => {
    const result = await advanceOrder(previous, data);
    setShowErrors(Boolean(result.errors));
    if (result.success) {
      setTarget(null);
      setFeedback(result.message ?? null);
      router.refresh();
    } else if (orderChanged(result.errors)) {
      router.refresh();
    }
    return result;
  }, {});

  if (!transitions[status].length && !target) return null;
  return <div className="space-y-2">
    <div className="flex flex-wrap gap-2">{transitions[status].map((next) => (
      <Button key={next} variant={next === "CANCELLED" ? "destructive" : "outline"} onClick={() => { setFeedback(null); setShowErrors(false); setTarget(next); }}>
        Mark {next.toLowerCase()}
      </Button>
    ))}</div>
    {feedback && <p role="status" className="text-sm">{feedback}</p>}
    <AlertDialog open={target !== null} onOpenChange={(open) => { if (!open && !pending) setTarget(null); }}>
      <AlertDialogContent>
        <AlertDialogTitle>Mark order {target?.toLowerCase()}?</AlertDialogTitle>
        <AlertDialogDescription>
          {target === "CANCELLED" ? "Cancelling an order does not refund a payment automatically. Refunds must be handled manually in Paymob." : "Confirm this order status change."}
        </AlertDialogDescription>
        <form action={action} className="space-y-4">
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="status" value={status} />
          <input type="hidden" name="updatedAt" value={updatedAt} />
          <input type="hidden" name="target" value={target ?? ""} />
          {showErrors && state.errors && <p role="alert" className="text-sm text-destructive">{displayError(state.errors)}</p>}
          <div className="flex gap-2">
            <Button type="submit" disabled={pending || !target || !transitions[status].includes(target)}>{pending ? "Saving..." : "Confirm"}</Button>
            <AlertDialogClose render={<Button type="button" variant="outline" disabled={pending} />}>Back</AlertDialogClose>
          </div>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  </div>;
}

export function DeleteStaleOrders({ id, details = false, rowActions }: { id?: string; details?: boolean; rowActions?: { label: string; links: { label: string; href: string }[] } }) {
  const router = useRouter();
  const [preview, setPreview] = useState<{ cutoff: string; count: number } | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function open() {
    setFeedback(null);
    startTransition(async () => {
      const result = await previewStaleOrders(id);
      if (!result.success) setFeedback(getFirstError(result.errors) ?? "Unable to count stale orders.");
      else if (result.data) setPreview(result.data);
    });
  }

  function remove() {
    if (!preview || !preview.count) return;
    startTransition(async () => {
      const result = await deleteStaleOrders({ id, ...preview });
      if (result.errors) {
        setFeedback(getFirstError(result.errors) ?? "Unable to delete stale orders.");
        setPreview(null);
      } else if (result.success) {
        setPreview(null);
        setFeedback(result.message ?? null);
        if (details) router.push("/admin/orders");
        router.refresh();
      }
    });
  }

  return <div className="space-y-2">
    {rowActions ? <AdminRowActions {...rowActions} onDelete={open} disabled={pending} /> : <Button type="button" variant={id ? "outline" : "destructive"} disabled={pending} onClick={open}>
      {pending && !preview ? "Checking..." : id ? "Delete stale order" : "Delete all stale pending orders"}
    </Button>}
    {feedback && <p role="status" className="text-sm">{feedback}</p>}
    <AlertDialog open={preview !== null} onOpenChange={(open) => { if (!open && !pending) setPreview(null); }}>
      <AlertDialogContent>
        <AlertDialogTitle>Delete {preview?.count ?? 0} stale pending order(s)?</AlertDialogTitle>
        <AlertDialogDescription>Only pending orders older than 24 hours with no payment records are eligible. Old payment links may still be paid; any late payment requires manual review and refund.</AlertDialogDescription>
        <div className="flex gap-2">
          <Button type="button" variant="destructive" disabled={pending || !preview?.count} onClick={remove}>{pending ? "Deleting..." : "Delete"}</Button>
          <AlertDialogClose render={<Button type="button" variant="outline" disabled={pending} />}>Cancel</AlertDialogClose>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  </div>;
}

type Shipping = { name: string; email: string; phone: string; address: string; city: string };

export function EditOrderShipping({ id, status, updatedAt, shipping }: { id: string; status: Status; updatedAt: string; shipping: Shipping }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [draft, setDraft] = useState(shipping);
  const [showErrors, setShowErrors] = useState(false);
  const [state, action, pending] = useActionState(async (previous: OrderActionState, data: FormData) => {
    const result = await saveOrderShipping(previous, data);
    setShowErrors(Boolean(result.errors));
    if (result.success) {
      setEditing(false);
      setFeedback(result.message ?? null);
      router.refresh();
    } else if (orderChanged(result.errors)) {
      router.refresh();
    }
    return result;
  }, {});
  const fields: { name: keyof Shipping; label: string; type?: string; maxLength: number }[] = [
    { name: "name", label: "Name", maxLength: 120 },
    { name: "email", label: "Email", type: "email", maxLength: 254 },
    { name: "phone", label: "Phone", type: "tel", maxLength: 30 },
    { name: "address", label: "Street address", maxLength: 120 },
    { name: "city", label: "City", maxLength: 60 },
  ];
  const canEdit = status === "PENDING" || status === "PROCESSING";
  if (!editing && !canEdit) return null;
  return <div className="space-y-3">
    {feedback && <p role="status" className="text-sm">{feedback}</p>}
    {!editing ? <Button type="button" variant="outline" onClick={() => { setFeedback(null); setDraft(shipping); setShowErrors(false); setEditing(true); }}>Edit shipping details</Button> :
      <form action={action} className="space-y-4">
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="status" value={status} />
        <input type="hidden" name="updatedAt" value={updatedAt} />
        {fields.map(({ name, label, type, maxLength }) => <div key={name} className="space-y-2">
          <Label htmlFor={`shipping-${name}`}>{label}</Label>
          <Input id={`shipping-${name}`} name={name} type={type ?? "text"} maxLength={maxLength} value={draft[name]} onChange={(event) => setDraft((previous) => ({ ...previous, [name]: event.target.value }))} required aria-invalid={showErrors && !!state.errors?.[name]} />
          {showErrors && state.errors?.[name]?.[0] && <p role="alert" className="text-sm text-destructive">{state.errors[name][0]}</p>}
        </div>)}
        {showErrors && (state.errors?._form || state.errors?.auth) && <p role="alert" className="text-sm text-destructive">{displayError(state.errors)}</p>}
        {!canEdit && <p role="status" className="text-sm text-muted-foreground">Shipping details can no longer be edited for this order. You can copy your changes before closing.</p>}
        <div className="flex gap-2"><Button type="submit" disabled={pending || !canEdit}>{pending ? "Saving..." : "Save shipping"}</Button><Button type="button" variant="outline" disabled={pending} onClick={() => setEditing(false)}>Cancel</Button></div>
      </form>}
  </div>;
}
