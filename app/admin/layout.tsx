import { TooltipProvider } from "@/components/ui/tooltip";
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar";

import Sidebar from "@/components/admin/dashboard/Sidebar";
import { getCurrentUser } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/unauthorized");

  return (
    <TooltipProvider>
      <SidebarProvider>
        <Sidebar user={user} />

        <SidebarInset>
          <header className="flex h-14 items-center border-b px-4 ">
            <SidebarTrigger />
            <span className="ml-3 font-semibold">Admin Dashboard</span>
          </header>

          <main className="flex-1 p-6">{children}</main>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
