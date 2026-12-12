import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";

import Sidebar from "@/components/admin/dashboard/Sidebar";
import { getCurrentUser } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/unauthorized");

  return (
    <TooltipProvider>
      <SidebarProvider className="bg-background">
        <Sidebar user={user} />

        <SidebarInset className="min-w-0">
          <header className="bg-card flex min-h-16 items-center justify-between gap-4 border-b px-3 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <SidebarTrigger className="size-10" />
              <span className="truncate text-sm font-semibold">Store operations</span>
            </div>
            <Link
              href="/"
              className="inline-flex min-h-10 shrink-0 items-center gap-2 text-sm font-medium hover:underline"
            >
              View store <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </header>

          <div className="mx-auto w-full min-w-0 max-w-[1600px] flex-1 p-4 sm:p-6 xl:p-8">
            {children}
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
