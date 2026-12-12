"use client";

import { useActionState, useState } from "react";
import { advanceOrder, type OrderActionState } from "@/app/actions/order.action";
import { getFirstError } from "@/helpers/errors";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogClose, AlertDialogContent, AlertDialogDescription, AlertDialogTitle } from "@/components/ui/alert-dialog";

type Status = "PROCESSING" | "SHIPPED";

function AdvanceOrderForm({ id, status, onSuccess, setBusy }: { id: string; status: Status; onSuccess: (message: string) => void; setBusy: (busy: boolean) => void }) {
  const [state, action, pending] = useActionState(async (previous: OrderActionState, data: FormData) => {
    setBusy(true);
    try {
      const result = await advanceOrder(previous, data);
      if (result.message) onSuccess(result.message);
      return result;
    } finally {
      setBusy(false);
    }
  }, {});
  const next = status === "PROCESSING" ? "shipped" : "delivered";
  return <form action={action} className="space-y-4">
    <input type="hidden" name="id" value={id} /><input type="hidden" name="status" value={status} />
    {state.errors && <p role="alert" className="text-sm text-destructive">{getFirstError(state.errors)}</p>}
    <div className="flex gap-2"><Button type="submit" disabled={pending}>{pending ? "Saving..." : `Confirm ${next}`}</Button><AlertDialogClose render={<Button type="button" variant="outline" disabled={pending} />}>Cancel</AlertDialogClose></div>
  </form>;
}

export function AdvanceOrder({ id, status }: { id: string; status: Status }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const next = status === "PROCESSING" ? "shipped" : "delivered";
  return <div className="space-y-2">
    <Button onClick={() => { setFeedback(null); setOpen(true); }}>Mark {next}</Button>
    {feedback && <p role="status" className="text-sm">{feedback}</p>}
    <AlertDialog open={open} onOpenChange={(value) => { if (!busy) setOpen(value); }}>
      <AlertDialogContent>
        <AlertDialogTitle>Mark order {next}?</AlertDialogTitle>
        <AlertDialogDescription>Confirm that this order has been {next}.</AlertDialogDescription>
        {open && <AdvanceOrderForm id={id} status={status} setBusy={setBusy} onSuccess={(message) => { setFeedback(message); setOpen(false); }} />}
      </AlertDialogContent>
    </AlertDialog>
  </div>;
}
