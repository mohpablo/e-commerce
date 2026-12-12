"use client";
import { getFirstError } from "@/helpers/errors";
import { useActionState, useState } from "react";
import { deleteCategory } from "@/app/actions/category.action";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogClose, AlertDialogContent, AlertDialogDescription, AlertDialogTitle } from "@/components/ui/alert-dialog";
export function DeleteCategory({ id, name }: { id: string; name: string }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(deleteCategory, {});
  return <><Button variant="destructive" onClick={() => setOpen(true)}>Delete category</Button><AlertDialog open={open} onOpenChange={setOpen}><AlertDialogContent>
    <AlertDialogTitle>Delete {name}?</AlertDialogTitle><AlertDialogDescription>Only categories with no products, including archived products, can be deleted.</AlertDialogDescription>
    <form action={action} className="space-y-4"><input type="hidden" name="id" value={id} />{state.errors && <p role="alert" className="text-sm text-destructive">{getFirstError(state.errors)}</p>}<div className="flex gap-2"><Button type="submit" variant="destructive" disabled={pending}>{pending ? "Deleting..." : "Delete"}</Button><AlertDialogClose render={<Button type="button" variant="outline" disabled={pending} />}>Cancel</AlertDialogClose></div></form>
  </AlertDialogContent></AlertDialog></>;
}
