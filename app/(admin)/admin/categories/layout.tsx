import { CategoriesProvider } from "@/contexts/CategoriesProvider";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <CategoriesProvider>{children}</CategoriesProvider>;
}
