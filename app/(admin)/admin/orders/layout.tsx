import { OrdersProvider } from "@/contexts/OrdersProvider";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <OrdersProvider>{children}</OrdersProvider>;
}
