import { PaymentsProvider } from "@/contexts/PaymentsProvider";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <PaymentsProvider>{children}</PaymentsProvider>;
}
