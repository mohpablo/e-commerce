import { ProductsProvider } from "@/contexts/ProductsProvider";

export default function AdminTablesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ProductsProvider>{children}</ProductsProvider>;
}
