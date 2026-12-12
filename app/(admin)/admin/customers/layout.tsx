import { CustomersProvider } from "@/contexts/CustomersProvider";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <CustomersProvider>{children}</CustomersProvider>;
}
