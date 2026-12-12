import { ProductsProvider } from "@/contexts/ProductsProvider";

export default function InventoryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ProductsProvider>{children}</ProductsProvider>;
}
