"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, LoaderCircle, MoreHorizontal, PackageSearch } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { TableCell, TableRow } from "@/components/ui/table";

export function AdminTableHeader({ title, description, eyebrow = "Store operations", actions }: {
  title: string; description: string; eyebrow?: string; actions?: React.ReactNode;
}) {
  return <header className="flex flex-wrap items-end justify-between gap-4 border-b pb-5">
    <div className="min-w-0">
      <p className="mb-2 font-mono text-[0.6875rem] font-medium uppercase tracking-widest text-muted-foreground">{eyebrow}</p>
      <h1 className="text-4xl font-semibold tracking-tighter text-balance [overflow-wrap:anywhere] sm:text-5xl lg:text-6xl">{title}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
  </header>;
}

export function AdminResults({ children, isPending, label = "Updating results" }: {
  children: React.ReactNode; isPending: boolean; label?: string;
}) {
  return <div className="admin-responsive-table relative min-w-0 overflow-hidden rounded-xl border bg-card" aria-busy={isPending}>
    {isPending && <div role="status" className="absolute inset-0 z-20 flex justify-center bg-background/60 pt-12 backdrop-blur-[1px]">
      <span className="sr-only">{label}</span>
      <LoaderCircle className="size-6 text-muted-foreground motion-safe:animate-spin" aria-hidden="true" />
    </div>}
    <div inert={isPending || undefined} className={isPending ? "opacity-50" : undefined}>{children}</div>
  </div>;
}

export function AdminPagination({ page, totalPages, total, count, isPending, previousHref, nextHref, navigate, singular = "result", plural = "results" }: {
  page: number; totalPages: number; total: number; count: number; isPending: boolean;
  previousHref?: string; nextHref?: string; navigate?: (href: string) => void;
  singular?: string; plural?: string;
}) {
  const router = useRouter();
  const go = (href: string) => navigate ? navigate(href) : router.push(href);
  return <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
    <p className="text-sm text-muted-foreground">{total} {total === 1 ? singular : plural} · {count} on this page</p>
    <div className="flex items-center gap-2">
      <span className="text-sm text-muted-foreground">Page {page} of {Math.max(totalPages, 1)}</span>
      <Button type="button" variant="outline" size="icon" aria-label="Previous page" disabled={isPending || !previousHref} onClick={() => previousHref && go(previousHref)}><ChevronLeft /></Button>
      <Button type="button" variant="outline" size="icon" aria-label="Next page" disabled={isPending || !nextHref} onClick={() => nextHref && go(nextHref)}><ChevronRight /></Button>
    </div>
  </div>;
}

export function AdminEmptyRow({ colSpan, title, description, children }: {
  colSpan: number; title: string; description: string; children?: React.ReactNode;
}) {
  return <TableRow><TableCell colSpan={colSpan} className="h-32 text-center text-muted-foreground">
    <div className="flex flex-col items-center justify-center gap-2 py-5">
      <PackageSearch className="size-8 opacity-40" aria-hidden="true" />
      <p className="font-medium text-foreground">{title}</p>
      <p className="whitespace-normal text-sm">{description}</p>
      {children}
    </div>
  </TableCell></TableRow>;
}

export function AdminRowActions({ label, links, onCancelStale, disabled }: {
  label: string; links: { label: string; href: string }[]; onCancelStale?: () => void; disabled?: boolean;
}) {
  return <DropdownMenu>
    <DropdownMenuTrigger render={<Button type="button" variant="ghost" size="icon" aria-label={`Actions for ${label}`} disabled={disabled} />}>
      <MoreHorizontal className="size-4" aria-hidden="true" />
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end">
      {links.map(({ href, label: text }) => <DropdownMenuItem key={href} render={<Link href={href} />}>{text}</DropdownMenuItem>)}
      {onCancelStale && <DropdownMenuItem variant="destructive" onClick={onCancelStale}>Cancel stale order</DropdownMenuItem>}
    </DropdownMenuContent>
  </DropdownMenu>;
}

export function PaymentStatusBadge({ status }: { status?: "PENDING" | "SUCCESS" | "FAILED" | "REFUNDED" }) {
  const labels = { PENDING: "Pending", SUCCESS: "Successful", FAILED: "Failed", REFUNDED: "Refunded" } as const;
  if (!status) return <Badge variant="secondary">No payment</Badge>;
  return <Badge variant={status === "FAILED" ? "destructive" : "outline"} className={status === "SUCCESS" ? "border-success/50 text-success" : undefined}>{labels[status]}</Badge>;
}
