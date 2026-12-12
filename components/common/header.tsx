import Link from "next/link";
import { Asterisk, Search, ShoppingBag } from "lucide-react";
import {
  NavigationMenu, NavigationMenuContent, NavigationMenuItem,
  NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { UserMenu } from "./user-menu";
import { MobileNav } from "./mobile-nav";
import type { Category } from "@/types/category.type";
import type { AuthUser } from "@/lib/auth";

type Props = {
  categories: Category[];
  cartCount?: number;
  user?: AuthUser | null;
};

export function Header({ categories, cartCount = 0, user }: Props) {
  return (
    <header className="studio-header sticky top-0 z-50 border-b">
      <div className="studio-wrap grid h-16 grid-cols-[1fr_auto] items-center gap-2 lg:grid-cols-[1fr_auto_1fr]">
        <div className="flex min-w-0 items-center gap-2">
          <MobileNav categories={categories} user={user} />
          <Link href="/" className="studio-wordmark" aria-label="Store home">
            <Asterisk className="studio-brand-symbol" aria-hidden="true" /> <span>store<i>.</i></span>
          </Link>
        </div>
        <NavigationMenu className="hidden lg:flex" aria-label="Shop navigation">
          <NavigationMenuList>
            <NavigationMenuItem><NavigationMenuLink render={<Link href="/products" className="studio-nav-link" />}>The collection</NavigationMenuLink></NavigationMenuItem>
            <NavigationMenuItem><NavigationMenuLink render={<Link href="/#the-edit" className="studio-nav-link" />}>Featured edit</NavigationMenuLink></NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuTrigger className="studio-nav-link bg-transparent">Categories</NavigationMenuTrigger>
              <NavigationMenuContent>
                <ul className="grid w-90 grid-cols-2 gap-1 p-2">
                  {categories.map((category) => (
                    <li key={category.id}><NavigationMenuLink render={<Link href={`/categories/${category.slug}`} />}>{category.name}</NavigationMenuLink></li>
                  ))}
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
            {user?.role === "ADMIN" && <NavigationMenuItem><NavigationMenuLink render={<Link href="/admin" className="studio-nav-link" />}>Admin</NavigationMenuLink></NavigationMenuItem>}
          </NavigationMenuList>
        </NavigationMenu>
        <div className="studio-header-controls flex items-center justify-end gap-1">
          <Link href="/products#catalog-search" aria-label="Search the collection" className="grid size-9 place-items-center hover:text-[#ddfb67]"><Search size={17} /></Link>
          <ThemeToggle />
          <Button variant="ghost" size="icon" className="relative" render={<Link href="/cart" />} nativeButton={false}>
            <ShoppingBag size={17} /><span className="sr-only">Cart, {cartCount} items</span>
            {cartCount > 0 && <span className="absolute top-0 right-0 min-w-4 bg-[#ddfb67] px-0.5 text-center text-[10px] text-[#17121d]">{cartCount > 9 ? "9+" : cartCount}</span>}
          </Button>
          <UserMenu user={user} />
        </div>
      </div>
    </header>
  );
}
