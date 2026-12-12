"use client";

import { useActionState } from "react";
import Link from "next/link";
import { saveCategory } from "@/app/actions/category.action";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Category = { id: string; name: string; slug: string; description: string | null };
export function CategoryForm({ category }: { category?: Category }) {
  const [state, action, pending] = useActionState(saveCategory, {});
  return (
    <form action={action} className="max-w-2xl space-y-5 rounded-xl border bg-card p-6">
      {category && <input type="hidden" name="id" value={category.id} />}
      <div className="space-y-2">
        <Label htmlFor="name">Name</Label>
        <Input id="name" name="name" required maxLength={100} defaultValue={category?.name} aria-invalid={!!state.errors?.name} aria-describedby={state.errors?.name ? "name-error" : undefined} />
        {state.errors?.name?.[0] && <p id="name-error" role="alert" className="text-sm text-destructive">{state.errors.name[0]}</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="slug">Slug</Label>
        <Input id="slug" name="slug" required maxLength={100} pattern="[a-z0-9]+(-[a-z0-9]+)*" defaultValue={category?.slug} aria-invalid={!!state.errors?.slug} aria-describedby={state.errors?.slug ? "slug-error" : "slug-help"} />
        <p id="slug-help" className="text-sm text-muted-foreground">Lowercase letters, numbers and hyphens.</p>
        {state.errors?.slug?.[0] && <p id="slug-error" role="alert" className="text-sm text-destructive">{state.errors.slug[0]}</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" name="description" maxLength={1000} defaultValue={category?.description ?? ""} aria-invalid={!!state.errors?.description} aria-describedby={state.errors?.description ? "description-error" : undefined} />
        {state.errors?.description?.[0] && <p id="description-error" role="alert" className="text-sm text-destructive">{state.errors.description[0]}</p>}
      </div>
      {(state.errors?._form?.[0] || state.errors?.auth?.[0]) && <p role="alert" className="text-sm text-destructive">{state.errors?._form?.[0] ?? state.errors?.auth?.[0]}</p>}
      <div className="flex gap-2"><Button type="submit" disabled={pending}>{pending ? "Saving..." : "Save category"}</Button><Link href="/admin/categories" className={buttonVariants({ variant: "outline" })}>Cancel</Link></div>
    </form>
  );
}
