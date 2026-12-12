"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Tags,
  ShoppingBag,
  Users,
  Store,
  CreditCard,
  LogOut,
  User,
  LucideIcon,
} from "lucide-react";

import {
  Sidebar as SidebarPrimitive,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar";
import { AuthUser } from "@/lib/auth";
import { Avatar, AvatarFallback, AvatarImage } from "../../ui/avatar";
import { useLogout } from "@/hooks/useLogout";


type NavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
};

const navigation: {
  label: string;
  items: NavItem[];
}[] = [
  {
    label: "Overview",
    items: [
      {
        title: "Dashboard",
        href: "/admin",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    label: "Store",
    items: [
      {
        title: "Products",
        href: "/admin/products",
        icon: Package,
      },
      {
        title: "Categories",
        href: "/admin/categories",
        icon: Tags,
      },
      {
        title: "Orders",
        href: "/admin/orders",
        icon: ShoppingBag,
      },
      {
        title: "Payments",
        href: "/admin/payments",
        icon: CreditCard,
      },
    ],
  },
  {
    label: "Users",
    items: [
      {
        title: "Customers",
        href: "/admin/customers",
        icon: Users,
      },
    ],
  },
];

type Props = {
  user: AuthUser;
};

export default function Sidebar({ user }: Props) {
  const { signOut, error, pending } = useLogout();
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();
  const closeMobileNav = () => { if (isMobile) setOpenMobile(false); };

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const initials =
    user.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "U";

  return (
    <SidebarPrimitive collapsible="icon">
      <SidebarHeader className="admin-sidebar-brand h-16 justify-center border-b px-2 py-0">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link href="/admin" />} onClick={closeMobileNav}>
              <div className="flex aspect-square size-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                <Store className="size-4" />
              </div>

              <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                <span className="truncate font-semibold">store.</span>
                <span className="truncate text-xs text-slate-300">
                  Operations
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {navigation.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      className="h-10 rounded-md data-active:bg-[#36446a] data-active:font-semibold"
                      render={<Link href={item.href} />}
                      onClick={closeMobileNav}
                      isActive={isActive(item.href)}
                      tooltip={item.title}
                    >
                      <item.icon />
                      <span className="group-data-[collapsible=icon]:hidden">
                        {item.title}
                      </span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter>
        <SidebarSeparator className="ml-0 -mr-2" />
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" className="cursor-default px-3 py-7">
              <Avatar className="size-8 shrink-0">
                {user?.image && (
                  <AvatarImage
                    src={user.image}
                    alt={user.name ?? "User avatar"}
                  />
                )}
                <AvatarFallback>
                  <span className="group-data-[collapsible=icon]:hidden">
                    {initials}
                  </span>
                  <User className="hidden size-4 group-data-[collapsible=icon]:block" />
                </AvatarFallback>
              </Avatar>
              <div className="grid min-w-0 flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                <span className="truncate font-semibold">{user.name}</span>
                <span className="truncate text-xs text-slate-300">
                  {user.email}
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>

          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="Sign out"
              className="text-slate-300 hover:text-rose-200"
              onClick={signOut}
              disabled={pending}
            >
              <LogOut />
              <span className="group-data-[collapsible=icon]:hidden">
                Sign out
              </span>
            </SidebarMenuButton>
            {error && (
              <p role="alert" className="px-2 text-sm text-destructive">
                {error}
              </p>
            )}
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </SidebarPrimitive>
  );
}
