import { StoreLogo } from "./storeLogo";
import Link from "next/link";
import { Search, ShoppingBag } from "lucide-react";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button, buttonVariants } from "@/components/ui/button";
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
    <header className="bg-background/95 backdrop-blur sticky top-0 z-50 border-b">
      <div className="mx-auto w-[92%] max-w-[1370px] grid h-16 grid-cols-[1fr_auto] items-center gap-2 lg:grid-cols-[1fr_auto_1fr]">
        <div className="flex min-w-0 items-center gap-2">
          <MobileNav categories={categories} user={user} />
          <StoreLogo />
        </div>
        <NavigationMenu className="hidden lg:flex" aria-label="Shop navigation">
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuLink render={<Link href="/products" className="min-h-10" />}>
                The collection
              </NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink render={<Link href="/#the-edit" className="min-h-10" />}>
                Featured edit
              </NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuTrigger className="min-h-10 bg-transparent">
                Categories
              </NavigationMenuTrigger>
              <NavigationMenuContent>
                <ul className="grid w-90 grid-cols-2 gap-1 p-2">
                  {categories.map((category) => (
                    <li key={category.id}>
                      <NavigationMenuLink render={<Link href={`/categories/${category.slug}`} />}>
                        {category.name}
                      </NavigationMenuLink>
                    </li>
                  ))}
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
            {user?.role === "ADMIN" && (
              <NavigationMenuItem>
                <NavigationMenuLink render={<Link href="/admin" className="min-h-10" />}>
                  Admin
                </NavigationMenuLink>
              </NavigationMenuItem>
            )}
          </NavigationMenuList>
        </NavigationMenu>
        <div className="flex items-center justify-end gap-1">
          <Link
            href="/products#catalog-search"
            aria-label="Search the collection"
            className={buttonVariants({ variant: "ghost", size: "icon" })}
          >
            <Search size={17} />
          </Link>
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon"
            className="relative"
            render={<Link href="/cart" />}
            nativeButton={false}
          >
            <ShoppingBag size={17} />
            <span className="sr-only">Cart, {cartCount} items</span>
            {cartCount > 0 && (
              <span className="absolute top-0 right-0 min-w-4 rounded-full bg-highlight px-0.5 text-center text-[10px] text-highlight-foreground">
                {cartCount > 9 ? "9+" : cartCount}
              </span>
            )}
          </Button>
          <UserMenu user={user} />
        </div>
      </div>
    </header>
  );
}
