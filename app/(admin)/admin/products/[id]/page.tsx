import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/admin";
import { getAdminProductById } from "@/services/product/product.service";
import { formatPrice } from "@/lib/format";
import { buttonVariants } from "@/components/ui/button";
export default async function ProductDetail({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const { id } = await params;
  const product = await getAdminProductById(id);
  if (!product) notFound();
  return <div className="space-y-6"><Link href="/admin/products" className="text-sm underline">Back to products</Link><header className="flex flex-wrap items-end justify-between gap-4 border-b pb-5"><div><h1 className="text-4xl font-semibold tracking-tighter">{product.name}</h1><p className="text-sm text-muted-foreground">{product.slug}</p></div><Link href={`/admin/products/${encodeURIComponent(id)}/edit`} className={buttonVariants()}>Edit product</Link></header><dl className="grid gap-4 rounded-xl border bg-card p-6 sm:grid-cols-2">{Object.entries({ Category: product.category?.name ?? "—", Price: formatPrice(Number(product.price)), Stock: String(product.stock), Status: product.archivedAt ? "Archived" : "Active", Description: product.description || "—" }).map(([label, value]) => <div key={label}><dt className="text-sm text-muted-foreground">{label}</dt><dd className="font-medium break-words">{value}</dd></div>)}</dl></div>;
}
